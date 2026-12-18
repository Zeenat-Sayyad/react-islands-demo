# React Islands Demo

Bring React into an Adobe Experience Manager (AEM) site one component at a time, without rewriting it as a single-page app.

AEM keeps owning the page: authors build it in the editor, the server renders HTML, and the dispatcher caches it. React takes over only the parts that need a user or interaction. Each of those parts is a small, independent **island**.

> "Acme" and every product in this repo are fictional. The site exists only to demonstrate the pattern.

## Why islands instead of a SPA

| What the business depends on | Full React SPA | React islands |
| --- | --- | --- |
| Authors building pages in the AEM editor | Every component rewritten, plus a JSON model for the editor | HTL authoring unchanged; islands still get AEM dialogs |
| Dispatcher and CDN page caching | Pages become client-side renders | HTML stays cacheable; per-user data comes separately |
| SEO on content pages | Needs server-side rendering added | Content is server-rendered HTML |
| Existing HTL components | Rebuilt in React | Reused as they are |
| Rollout risk | One big switch-over | One component at a time |

## How it works

```
AEM (server)
 ├─ HTL page                      cacheable HTML, renders content + island markers
 │   └─ <div class="react-component"
 │          data-component="react-islands-demo/components/react/product-list"
 │          data-component-id="productlist">
 │        …server-rendered skeleton…
 │      </div>
 ├─ page.islands-pagedata.json            authored props for every island  (cacheable)
 └─ page.islands-servicedata.json         live, per-user data              (never cached)

Browser
 └─ clientlib-react
     ├─ finds every .react-component marker
     ├─ fetches both JSON files once, joins them by data-component-id
     ├─ lazy-loads each component's chunk from a registry
     ├─ mounts it when it scrolls into view (author mode: immediately)
     ├─ shows the server skeleton while loading, so nothing shifts
     ├─ wraps it in its own error boundary, so one failure can't break the page
     └─ islands talk through browser events, e.g. islands:favorite-changed
```

### The dual JSON contract

Java models only produce data; React owns the UI.

- **`.islands-pagedata.json`**: what authors set in dialogs. It's the same for every visitor, so the dispatcher can cache it. It's served by `StaticDataServlet`.
- **`.islands-servicedata.json`**: data for the current user (profile, favourites, live status). It's served by `GetPageServiceDataServlet` with `Cache-Control: private, no-store`, and the dispatcher never caches it.

Both are keyed by component ID, so two copies of the same component on one page each get their own data.

### Author mode

In the AEM editor, components are re-rendered in place whenever an author edits them. The loader handles this. It listens for `foundation-contentloaded` and DOM changes, re-mounts the islands that changed using fresh data, and unmounts the ones that were removed.

## Run it

### Just the React islands (no AEM)

Needs Node 20.

```bash
cd ui.frontend/react
npm ci
npm start      # http://localhost:3000, uses mock JSON from public/mock
npm test
```

### The full site in AEM

Needs Java 11 or 21, Maven 3.9+, and a local [AEM as a Cloud Service SDK](https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/implementing/developing/aem-as-a-cloud-service-sdk.html) author running on port 4502.

The easiest way is the deploy script. It checks that AEM is up, builds everything, confirms the React bundle is current, installs the package, and checks that the page data comes back:

```bash
./deploy-local.sh
```

To use Maven's own deploy instead, run:

```bash
mvn clean install -PautoInstallSinglePackage
```

Maven runs the frontend builds as well. Then open:

- In the editor: `http://localhost:4502/editor.html/content/react-islands-demo/us/en/islands-demo.html`
- As a visitor: `http://localhost:4502/content/react-islands-demo/us/en/islands-demo.html?wcmmode=disabled`

Other profiles:

| Command | What it does |
| --- | --- |
| `mvn clean install -PautoInstallSinglePackagePublish` | Deploy to a publish instance on port 4503 |
| `mvn clean install -PautoInstallBundle` | Deploy only the Java bundle |
| `mvn clean install -Daem.port=4504 -PautoInstallSinglePackage` | Deploy to an author on another port |

> **Webpack is pinned to `5.98.0`** in both `ui.frontend` packages. With newer 5.x releases, the minified production bundle mounted the islands but rendered nothing, with no error. Unminified and development builds were fine. Check the production build in a browser before upgrading.

## Where to look

| Idea | File |
| --- | --- |
| Island loader: find markers, fetch data, mount, author-mode refresh | `ui.frontend/react/src/index.js` |
| Lazy component registry with one chunk per component | `ui.frontend/react/src/utils/componentRegistry.js` |
| Mount on view, skeleton as the Suspense fallback | `ui.frontend/react/src/utils/renderUtils.js`, `mountWhenVisible.js` |
| Error boundary per island | `ui.frontend/react/src/utils/LazyErrorBoundary.js` |
| JSON URLs built from the page path, works on vanity URLs | `ui.frontend/react/src/utils/pageJsonUrls.js` |
| Browser-event contract between islands | `ui.frontend/react/src/utils/events.js` |
| React components | `ui.frontend/react/src/component/` |
| HTL markers and skeletons | `ui.apps/.../components/react/*/` |
| Page and service JSON servlets | `core/.../servlets/StaticDataServlet.java`, `GetPageServiceDataServlet.java` |
| Per-component data models | `core/.../models/react/` |
| Dispatcher rule that keeps islands-servicedata uncached | `dispatcher/src/conf.dispatcher.d/cache/rules.any` |

## Project structure

| Module | Contents |
| --- | --- |
| `core` | Java bundle: Sling Models, the two JSON servlets, the favourites servlet |
| `ui.frontend/site` | TypeScript and SCSS for the server-rendered components, built into `clientlib-site` |
| `ui.frontend/react` | React islands, built with webpack into `clientlib-react` |
| `ui.apps` | Components (HTL), dialogs, clientlib definitions |
| `ui.content` | Demo pages, templates, experience fragments, sample assets |
| `ui.config` | OSGi configuration |
| `dispatcher` | Dispatcher and Apache configuration |
| `all` | Single package containing everything, for deployment |
| `it.tests`, `ui.tests` | Integration and UI tests |

## Tests

```bash
cd ui.frontend/react && npm test     # 89 Jest tests for the loader, utilities and components
mvn clean test                       # Java unit tests
```

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Connection refused` during deploy | AEM isn't running on that port. Start it, or run `AEM_URL=http://localhost:<port> ./deploy-local.sh`. |
| Islands are empty and the JSON is `{"components":[]}` | Another project on the same AEM registers servlets for the same selectors. This repo uses `islands-pagedata` / `islands-servicedata` to avoid that; check with `/system/console/servletresolver`. |
| The Network tab shows `.pagedata.json` without `islands-` | The browser or AEM is serving an old bundle. Redeploy and hard-refresh. |
| Islands mount but render nothing | Check that `webpack` is `5.98.0` in both `ui.frontend` packages (see the note above). |

## Tradeoffs

- **The React bundle loads on every page.** Pages without islands make no data requests, but they still download it (about 48 KB gzipped). Including the clientlib only on templates that use islands would save that.
- **Each page fetches two JSON files.** Keep `islands-pagedata.json` cached aggressively.
- **Islands can't share React context.** Keep cross-island state small and pass it through browser events.
- **There's a limit.** If most of a page turns into React, the hybrid costs more than it saves, and a full framework becomes the better choice.

## Licence

[Apache License 2.0](LICENSE)
