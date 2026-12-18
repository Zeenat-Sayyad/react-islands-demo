package com.reactislands.demo.core.models.react.networkdashboard;

import com.reactislands.demo.core.services.GenericStructureBaseModel;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;

@Model(
        adaptables = Resource.class,
        adapters = GenericStructureBaseModel.class,
        resourceType = "react-islands-demo/components/react/network-dashboard",
        defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class NetworkDashboardStaticModel implements GenericStructureBaseModel {
    // Marker only — dialog structure exported automatically.
}
