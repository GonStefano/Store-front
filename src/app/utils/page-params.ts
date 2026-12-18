import { HttpParams } from "@angular/common/http";
import { PageQuery } from "../models/page.model";

export function buildPageParams({ page = 0, size = 12, sort }: PageQuery, defaultSort?: string): HttpParams {
    let params = new HttpParams()
        .set('page',page)
        .set('size', Math.min(size, 100));
    
        const effectiveSort = sort ?? defaultSort;
    if(effectiveSort) {
        params = params.set('sort',effectiveSort);
    }

    return params
}