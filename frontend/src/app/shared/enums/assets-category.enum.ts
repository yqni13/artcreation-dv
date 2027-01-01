export enum AssetsCategory {
    PROFILE = 'about',
    EXH = 'artExhibition'
}

export const ALL_CATEGORY = 'all' as const;

export type AdminAssetsCategory = AssetsCategory | typeof ALL_CATEGORY;