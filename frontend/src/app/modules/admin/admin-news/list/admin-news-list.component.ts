import { CRUDMode } from './../../../../shared/enums/crud-mode.enum';
import { Component, inject, OnDestroy, OnInit, signal, computed } from "@angular/core";
import { FormControl } from "@angular/forms";
import { filter, tap } from "rxjs";
import { NewsItemWGP } from "../../../../api/interfaces/news-response.interface";
import { NewsAPIService } from "../../../../api/services/news.api.service";
import { SortingOption } from '../../../../shared/enums/sorting-option.enum';
import { AbstractAdminListComponent } from '../../../../common/components/abstracts/admin-list.abstract.component';
import { AdminListImportsModule } from '../../../../common/helper/admin-list.imports.helper';
import { AdminRoute } from '../../../../api/routes/admin.route.enum';
import { FilterNewsService } from '../../../../shared/services/filter-news.service';

@Component({
    selector: 'app-admin-news-list',
    imports: [
        ...AdminListImportsModule
    ],
    templateUrl: './admin-news-list.component.html',
    styleUrl: '../../admin.component.scss'
})
export class AdminNewsListComponent extends AbstractAdminListComponent implements OnInit, OnDestroy {

    private readonly newsApi = inject(NewsAPIService);
    private readonly newsFilter = inject(FilterNewsService);

    protected readonly SortingOptionEnum = SortingOption;

    private readonly sorting = signal<SortingOption>(SortingOption.DESC);
    readonly currSorting = computed<SortingOption>(() => this.sorting());
    private readonly newsList = signal<NewsItemWGP[]>([]);
    private readonly modifiedList = signal<NewsItemWGP[]>([]);
    readonly currList = computed<NewsItemWGP[]>(() => this.modifiedList());

    constructor() {
        super();
    }

    ngOnInit() {
        this.subscriptionHttpObservationFindAll$ = this.httpObservation.newsFindAllWithGalleryPathsStatus$.pipe(
            filter((x) => x !== null && x !== undefined),
            tap((isStatus200: boolean) => {
                if(isStatus200) {
                    this.httpObservation.setNewsFindAllWithGalleryPathsStatus(false);
                    this.isLoadingResponse = false;
                }
            })
        ).subscribe();

        this.initNews();
        this.initEdit();
    }

    private initForm() {
        this.searchForm = this.fb.group({
            searchText: new FormControl(''),
            sorting: new FormControl('')
        });
    }

    private initEdit() {
        this.initForm();
        this.searchForm.patchValue({
            searchText: '',
            sorting: SortingOption.DESC
        })
    }

    private initNews() {
        this.isLoadingResponse = true;
        this.newsApi.sendGetAllWithGalleryPathsRequest().subscribe(data => {
            this.newsList.set(data.body?.body.data ?? []);
            this.modifiedList.set(this.newsList());
        });
    }

    onDateTimeChange(event?: unknown) {
        let searchText = '';
        if (event) {
            searchText = this.searchForm.get('searchText')?.value;
            this.sorting.set((((event as Event).target as HTMLInputElement)?.value as SortingOption) ?? SortingOption.DESC);
        }

        this.modifiedList.set(this.newsFilter.filterByKeyValue(this.currSorting(), this.newsList()));

        if(searchText !== '') {
            this.filterListBySearchText(searchText);
        }
    }

    filterListBySearchText(searchText: string) {
        searchText = searchText.toLowerCase();
        this.onDateTimeChange();
        this.modifiedList.set(this.modifiedList().filter((data) => 
            data.created_on.toString().includes(searchText) ||
            data.last_modified.toString().includes(searchText) ||
            data.title?.toLowerCase().includes(searchText) ||
            data.content?.toLowerCase().includes(searchText)            
        ));
    }

    navigateToUpdateItem(id: string) {
        const data = {
            mode: CRUDMode.UPDATE,
            entryId: id,
        }
        this.dataSharing.setSharedData(data);
        this.router.navigate([`admin${AdminRoute.NEWS}/${data.entryId}`])
    }
}