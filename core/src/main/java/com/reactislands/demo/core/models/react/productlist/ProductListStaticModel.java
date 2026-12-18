package com.reactislands.demo.core.models.react.productlist;

import com.reactislands.demo.core.services.GenericStructureBaseModel;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;


@Model(
        adaptables = Resource.class,
        adapters = GenericStructureBaseModel.class,
        resourceType = "react-islands-demo/components/react/product-list",
        defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class ProductListStaticModel implements GenericStructureBaseModel {
}

