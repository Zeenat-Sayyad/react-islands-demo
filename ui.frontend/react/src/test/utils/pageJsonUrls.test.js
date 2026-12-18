import { getPageJsonUrls } from '../../utils/pageJsonUrls';

const loc = (pathname) => ({ origin: 'https://example.com', pathname });

describe('getPageJsonUrls', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    jest.restoreAllMocks();
  });

  test('uses the aem-page-path meta tag when present', () => {
    document.head.innerHTML = '<meta name="aem-page-path" content="/content/site/us/en/home">';
    expect(getPageJsonUrls(document, loc('/'))).toEqual({
      pageDataUrl: 'https://example.com/content/site/us/en/home.islands-pagedata.json',
      serviceDataUrl: 'https://example.com/content/site/us/en/home.islands-servicedata.json',
    });
  });

  test('derives the path from a .html URL, dropping selectors and suffix', () => {
    expect(getPageJsonUrls(document, loc('/content/site/page.mobile.html/extra')).pageDataUrl)
      .toBe('https://example.com/content/site/page.islands-pagedata.json');
  });

  test('warns instead of silently fetching HTML on an extensionless URL', () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    getPageJsonUrls(document, loc('/products/router'));
    expect(console.warn).toHaveBeenCalled();
  });
});
