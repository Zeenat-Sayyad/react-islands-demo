package com.reactislands.demo.core.models.react.productfavorite;

import com.reactislands.demo.core.services.GenericStructureBaseModel;
import org.apache.sling.api.resource.Resource;
import org.apache.sling.models.annotations.DefaultInjectionStrategy;
import org.apache.sling.models.annotations.Model;


@Model(
        adaptables = Resource.class,
        adapters = GenericStructureBaseModel.class,
        resourceType = "react-islands-demo/components/react/product-favorite",
        defaultInjectionStrategy = DefaultInjectionStrategy.OPTIONAL
)
public class ProductFavoriteStaticModel implements GenericStructureBaseModel {
}
