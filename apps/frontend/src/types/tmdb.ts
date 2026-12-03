export type TmdbMediaType = 'movie' | 'tv';

export interface TmdbMediaItem {
    id: number;
    mediaType: TmdbMediaType;
    title: string;
    originalTitle: string;
    overview: string;
    posterPath: string | null;
    backdropPath: string | null;
    releaseDate: string;
    voteAverage: number;
    voteCount: number;
    genreIds: number[];
    popularity: number;
    originalLanguage: string;
}

export interface TmdbGenre {
    id: number;
    name: string;
}

export interface TmdbCastMember {
    id: number;
    name: string;
    character: string;
    profilePath: string | null;
    order: number;
}

export interface TmdbDetail extends TmdbMediaItem {
    genres: TmdbGenre[];
    runtime?: number;
    episodeRunTime?: number[];
    seasons?: TmdbSeasonSummary[];
    numberOfSeasons?: number;
    numberOfEpisodes?: number;
    status: string;
    tagline: string;
    homepage: string;
}

export interface CmsMatchResult {
    vod_id: string | number;
    vod_name: string;
    vod_pic: string;
    site: string;
    sourceName: string;
}

export interface TmdbHomeData {
    trending: TmdbMediaItem[];
    popularMovies: TmdbMediaItem[];
    popularTvShows: TmdbMediaItem[];
    nowPlaying: TmdbMediaItem[];
    upcoming: TmdbMediaItem[];
    topRatedMovies: TmdbMediaItem[];
    topRatedTv: TmdbMediaItem[];
    movieGenres: TmdbGenre[];
    tvGenres: TmdbGenre[];
}

export interface TmdbSearchData {
    results: TmdbMediaItem[];
    page: number;
    totalPages: number;
    totalResults: number;
}

export interface TmdbDetailData {
    detail: TmdbDetail;
    credits: {
        cast: TmdbCastMember[];
    };
    recommendations: TmdbMediaItem[];
    similar: TmdbMediaItem[];
}

export interface TmdbSeasonSummary {
    id: number;
    name: string;
    seasonNumber: number;
    episodeCount: number;
    airDate: string | null;
    overview: string;
    posterPath: string | null;
}
export interface TmdbEpisode {
    id: number;
    name: string;
    episodeNumber: number;
    overview: string;
    airDate: string | null;
    runtime: number | null;
    stillPath: string | null;
    voteAverage: number;
}
export interface TmdbSeasonData {
    id: number;
    name: string;
    seasonNumber: number;
    overview: string;
    episodes: TmdbEpisode[];
}
