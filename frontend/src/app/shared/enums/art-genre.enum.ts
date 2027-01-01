export enum ArtGenre {
    ABSTRACT = 'abstract',
    CREATIVE = 'creative',
    NATURE = 'nature',
    PEOPLE = 'people',
    POURING = 'pouring',
    SPIRITUAL = 'spiritual',
}

export const ALL_GENRE = 'all' as const;

export type AdminArtGenre = ArtGenre | typeof ALL_GENRE;