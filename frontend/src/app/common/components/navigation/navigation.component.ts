import { AfterViewInit, Component, ElementRef, OnInit, inject, viewChild } from "@angular/core";
import { NavigationService } from "../../../shared/services/navigation.service";
import { NavigationEnd, Route, Router, RouterEvent, RouterModule } from "@angular/router";
import { CommonModule } from "@angular/common";
import { ThemeOption } from "../../../shared/enums/theme-option.enum";
import { TranslateModule } from "@ngx-translate/core";
import { filter } from "rxjs";
import { AuthService } from "../../../shared/services/auth.service";
import { ThemeHandlerService } from "../../../shared/services/theme-handler.service";
import { DeviceService } from "../../../shared/services/device.service";

@Component({
    selector: 'artdv-navigation',
    imports: [
        CommonModule,
        RouterModule,
        TranslateModule
    ],
    templateUrl: './navigation.component.html',
    styleUrl: './navigation.component.scss'
})
export class NavigationComponent implements OnInit, AfterViewInit {

    private readonly router = inject(Router);
    private readonly auth = inject(AuthService);
    private readonly navigation = inject(NavigationService);
    private readonly themeHandler = inject(ThemeHandlerService);
    protected readonly device = inject(DeviceService);

    private readonly themeModeIcon = viewChild<ElementRef>('themeModeIcon');

    protected routes: Route[] = [];
    protected selectedTheme: ThemeOption = this.themeHandler.checkThemeSettings();;

    constructor () {
        this.themeHandler.setThemeSettings(this.selectedTheme);
        this.router.events
        .pipe(filter(evt => evt instanceof NavigationEnd))
        .subscribe((event: RouterEvent) => {
            this.navigation.setPreviousUrl(this.navigation.getCurrentUrl());
            this.navigation.setCurrentUrl(event.url);
            this.redirectNotAuthRoute(event.url);
        });
    }

    ngOnInit() {
        this.routes = this.getRoutes();
    }
    
    ngAfterViewInit() {
        // necessary to clean and newly add classes
        // in case of lightmode it would overwrite with both modes
        this.applyThemeClass();
    }

    private getRoutes(): Route[] {
        return this.navigation.getNavigationRoutes();
    }

    protected setTheme() {
        this.selectedTheme = this.themeHandler.switchTheme(this.selectedTheme);
    }

    private applyThemeClass() {
        if(this.themeModeIcon) {
            this.themeModeIcon()?.nativeElement.classList.remove(ThemeOption.darkMode, ThemeOption.lightMode);
            this.themeModeIcon()?.nativeElement.classList.add(this.selectedTheme);
        }
    }

    authRoute(auth: boolean | null): boolean {
        if(!auth || (auth && this.auth.isLoggedIn())) {
            return true;
        }
        return false;
    }

    redirectNotAuthRoute(url: string) {
        if(this.auth.isLoggedIn() && url === '/login') {
            this.router.navigate(['admin']);
        }
        if(!this.auth.isLoggedIn() && url === '/admin') {
            this.router.navigate(['login']);
        }
    }
}