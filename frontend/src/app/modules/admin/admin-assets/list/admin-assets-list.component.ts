import { Component, inject, OnInit, signal, computed } from "@angular/core";
import { AdminListImportsModule } from "../../../../common/helper/admin-list.imports.helper";
import { AbstractAdminListComponent } from "../../../../common/components/abstracts/admin-list.abstract.component";
import { FormControl } from "@angular/forms";
import { filter, tap } from "rxjs";
import { CRUDMode } from "../../../../shared/enums/crud-mode.enum";
import { AdminRoute } from "../../../../api/routes/admin.route.enum";
import { AssetsItem } from "../../../../api/interfaces/assets.response.interface";
import { AdminAssetsCategory, ALL_CATEGORY, AssetsCategory } from "../../../../shared/enums/assets-category.enum";
import { AssetsAPIService } from "../../../../api/services/assets.api.service";

@Component({
    selector: 'app-admin-assets-list',
    imports: [
        ...AdminListImportsModule
    ],
    templateUrl: './admin-assets-list.component.html',
    styleUrl: '../../admin.component.scss'
})
export class AdminAssetsListComponent extends AbstractAdminListComponent implements OnInit {

    private readonly assetsApi = inject(AssetsAPIService);

    protected readonly AssetsCategoryEnum = { ...AssetsCategory, ALL: 'all' } as const;

    private readonly category = signal<AdminAssetsCategory>(ALL_CATEGORY);
    protected readonly currCategory = computed<AdminAssetsCategory>(() => this.category());
    private readonly assetsList = signal<AssetsItem[]>([]);
    private readonly modifiedList = signal<AssetsItem[]>([]);
    protected readonly currList = computed<AssetsItem[]>(() => this.modifiedList());

    constructor() {
        super();
    }

    ngOnInit() {
        this.subscriptionHttpObservationFindAll$ = this.httpObservation.assetsFindAllStatus$.pipe(
            filter((x) => x !== null && x !== undefined),
            tap((isStatus200: boolean) => {
                if(isStatus200) {
                    this.httpObservation.setAssetsFindAllStatus(false);
                    this.isLoadingResponse = false;
                }
            })
        ).subscribe();

        this.initAssets();
        this.initEdit();
    }

    private initForm() {
        this.searchForm = this.fb.group({
            searchText: new FormControl(''),
            category: new FormControl('')
        });
    }

    private initEdit() {
        this.initForm();
        this.searchForm.patchValue({
            searchText: '',
            category: 'all'
        })
    }

    private initAssets() {
        this.isLoadingResponse = true;
        this.assetsApi.sendGetAllRequest().subscribe(data => {
            this.assetsList.set(data.body?.body.data ?? []);
            this.modifiedList.set(this.assetsList());
        });
    }

    onCategoryChange(event?: unknown) {
        let searchText = '';
        if (event) {
            searchText = this.searchForm.get('searchText')?.value;
            this.category.set((((event as Event)?.target as HTMLInputElement)?.value as AdminAssetsCategory) ?? (event as AdminAssetsCategory));
        }

        if(this.currCategory() === ALL_CATEGORY) {
            this.modifiedList.set(this.assetsList());
        } else {
            this.modifiedList.set(this.assetsList().filter(data => data.category === this.currCategory()));
        }

        if(searchText !== '') {
            this.filterListBySearchText(searchText);
        }
    }

    filterListBySearchText(searchText: string) {
        searchText = searchText.toLowerCase();
        this.onCategoryChange();
        this.modifiedList.set(this.modifiedList().filter((data) => 
            (data.location ?? '').toLowerCase().includes(searchText) ||
            data.datetime.toString().includes(searchText) ||
            data.created_on.toString().includes(searchText) ||
            data.last_modified.toString().includes(searchText)
        ));
    }

    navigateToUpdateItem(id: string) {
        const data = {
            mode: CRUDMode.UPDATE,
            entryId: id,
        }
        this.dataSharing.setSharedData(data);
        this.router.navigate([`admin${AdminRoute.ASSETS}/${data.entryId}`])
    }
}