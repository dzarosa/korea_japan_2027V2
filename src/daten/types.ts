export interface LocationPoint {
    lat: number;
    lng: number;
    t: string;
}

export interface ItineraryDay {
    id: string;
    num: string;
    date: string;
    city: string;
    title: string;
    hotel: string;
    kr: boolean;
    jp: boolean;
    stops: string[];
    modes: string[];
    trans: string[];
    det: string[];
    tim: string[];
}
