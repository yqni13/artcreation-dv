/* eslint-disable @angular-eslint/prefer-on-push-component-change-detection */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { environment } from './../../../../environments/environment';
import { GalleryRoute } from './../../../api/routes/gallery.route.enum';
import { BaseRoute } from './../../../api/routes/base.route.enum';
import { CRUDMode } from './../../../shared/enums/crud-mode.enum';
import { AfterViewInit, Component, inject, OnDestroy, ChangeDetectionStrategy } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { filter, Subscription, tap } from "rxjs";
import { HttpObservationService } from '../../../shared/services/http-observation.service';
import { AuthService } from '../../../shared/services/auth.service';
import { DataShareService } from '../../../shared/services/data-share.service';
import { Router } from '@angular/router';
import { AdminRoute } from '../../../api/routes/admin.route.enum';
import { NewsRoute } from '../../../api/routes/news.route.enum';
import { AssetsRoute } from '../../../api/routes/assets.route.enum';

@Component({
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    host: {
        '(document:keydown)': 'navigateSearchByKey($event)'
    }
})
export abstract class AbstractAdminListComponent implements AfterViewInit, OnDestroy {

    protected router = inject(Router);
    protected fb = inject(FormBuilder);
    protected auth = inject(AuthService);
    protected dataSharing = inject(DataShareService);
    protected httpObservation = inject(HttpObservationService);

    protected searchForm: FormGroup = new FormGroup({});
    protected hasSearchText = false;
    protected isLoadingResponse = false;
    protected storageDomain = environment.STORAGE_URL.trim();
    protected readonly AdminRouteEnum = AdminRoute;
    protected readonly AssetsRouteEnum = AssetsRoute;
    protected readonly GalleryRouteEnum = GalleryRoute;
    protected readonly NewsRouteEnum = NewsRoute;

    protected subscriptionHttpObservationFindAll$ = new Subscription();
    private subscriptionHttpObservationError$ = new Subscription();
    private delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    // ABSTRACTS
    abstract filterListBySearchText(searchText: string): void;

    abstract navigateToUpdateItem(id: string): void;

    // METHODS
    ngAfterViewInit() {
        this.subscriptionHttpObservationError$ = this.httpObservation.errorStatus$.pipe(
            filter((x) => x),
            tap(async (response: any) => {
                if(this.auth.getExceptionList().includes(response.error.headers.error)) {
                    await this.delay(500); // delay after snackbar displays
                    this.httpObservation.setErrorStatus(false);
                    this.isLoadingResponse = false;
                }
            })
        ).subscribe();
    }

    onSearchSubmit() {
        const searchText = this.searchForm.get('searchText')?.value ?? '';
        this.filterListBySearchText(searchText);
    }

    onSearchTextChange(event: unknown) {
        this.hasSearchText = event !== '' ? true : false;
        this.onSearchSubmit();
    }

    removeSearchText() {
        this.searchForm.get('searchText')?.setValue('');
        this.hasSearchText = false;
        this.onSearchSubmit();
    }

    navigateSearchByKey(event: KeyboardEvent) {
        if(event.key === 'Enter') {
            this.onSearchSubmit();
        } else if(event.key === 'Escape') {
            this.hasSearchText = false;
            this.searchForm.get('searchText')?.setValue('');
            this.onSearchSubmit();
        }
    }

    navigateToCreateItem(adminRoute: AdminRoute, specificRoute: GalleryRoute | NewsRoute) {
        const data = { mode: CRUDMode.CREATE };
        this.dataSharing.setSharedData(data);
        this.router.navigate([`${BaseRoute.ADMIN}${adminRoute}/${specificRoute}`]);
    }

    navigateToDashboard() {
        this.router.navigate([BaseRoute.ADMIN]);
    }

    ngOnDestroy() {
        this.subscriptionHttpObservationFindAll$.unsubscribe();
        this.subscriptionHttpObservationError$.unsubscribe();
    }
}