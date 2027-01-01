import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { GalleryAPIService } from "../../../../api/services/gallery.api.service";
import { GalleryItem } from "../../../../api/interfaces/gallery-response.interface";
import { CRUDMode } from "../../../../shared/enums/crud-mode.enum";
import { FormControl } from "@angular/forms";
import { ALL_GENRE, ArtGenre, AdminArtGenre } from "../../../../shared/enums/art-genre.enum";
import { AdminRoute } from "../../../../api/routes/admin.route.enum";
import { filter, tap } from "rxjs";
import { AdminListImportsModule } from "../../../../common/helper/admin-list.imports.helper";
import { AbstractAdminListComponent } from "../../../../common/components/abstracts/admin-list.abstract.component";

@Component({
    selector: 'app-admin-gallery-list',
    imports: [
        ...AdminListImportsModule
    ],
    templateUrl: './admin-gallery-list.component.html',
    styleUrl: '../../admin.component.scss'
})
export class AdminGalleryListComponent extends AbstractAdminListComponent implements OnInit {

    private readonly galleryApi = inject(GalleryAPIService);

    protected readonly GenreOptionEnum = { ...ArtGenre, ALL: 'all' } as const;

    private readonly genre = signal<AdminArtGenre>(ALL_GENRE);
    protected readonly currGenre = computed<AdminArtGenre>(() => this.genre());
    private readonly galleryList = signal<GalleryItem[]>([]);
    private readonly modifiedList = signal<GalleryItem[]>([]);
    protected readonly currList = computed<GalleryItem[]>(() => this.modifiedList());

    constructor() {
        super();
    }

    ngOnInit() {
        this.subscriptionHttpObservationFindAll$ = this.httpObservation.galleryFindAllStatus$.pipe(
            filter((x) => x !== null && x !== undefined),
            tap((isStatus200: boolean) => {
                if(isStatus200) {
                    this.httpObservation.setGalleryFindAllStatus(false);
                    this.isLoadingResponse = false;
                }
            })
        ).subscribe();

        this.initGallery();
        this.initEdit();
    }

    private initForm() {
        this.searchForm = this.fb.group({
            searchText: new FormControl(''),
            genre: new FormControl('')
        });
    }

    private initEdit() {
        this.initForm();
        this.searchForm.patchValue({
            searchText: '',
            genre: 'all'
        })
    }

    private initGallery() {
        this.isLoadingResponse = true;
        this.galleryApi.sendGetAllRequest().subscribe(data => {
            this.galleryList.set(data.body?.body.data ?? []);
            this.modifiedList.set(this.galleryList());
        });
    }

    onGenreChange(event?: unknown) {
        let searchText = '';
        if (event) {
            searchText = this.searchForm.get('searchText')?.value;
            this.genre.set((((event as Event)?.target as HTMLInputElement)?.value as AdminArtGenre) ?? (event as AdminArtGenre));
        }

        if (this.currGenre() === ALL_GENRE) {
            this.modifiedList.set(this.galleryList());
        } else {
            this.modifiedList.set(this.galleryList().filter(data => data.art_genre === this.currGenre()));
        }

        if(searchText !== '') {
            this.filterListBySearchText(searchText);
        }
    }

    filterListBySearchText(searchText: string) {
        searchText = searchText.toLowerCase();
        this.onGenreChange();
        this.modifiedList.set(this.modifiedList().filter((data) => 
            (data.reference_nr).toLowerCase().includes(searchText) ||
            data.title?.toLowerCase().includes(searchText) ||
            data.dimensions.toLowerCase().includes(searchText) ||
            data.art_medium.toLowerCase().includes(searchText) ||
            data.art_technique.toLowerCase().includes(searchText) ||
            String(data.publication_year).toLowerCase().includes(searchText)
        ));
    }

    navigateToUpdateItem(id: string) {
        const data = {
            mode: CRUDMode.UPDATE,
            entryId: id,
            refNr: (this.galleryList().find(data => data.gallery_id === id))?.reference_nr
        }
        this.dataSharing.setSharedData(data);
        this.router.navigate([`admin${AdminRoute.GALLERY}/${data.refNr}`])
    }
}