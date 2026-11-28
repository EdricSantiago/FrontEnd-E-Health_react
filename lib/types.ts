export type Doctor={id:number;name:string;specialty:string;rating:string;experience:string;fee:number;bio:string;imageUrl:string;slots:{weekday:number;time:string}[]};
export type Product={id:number;name:string;category:string;unit:string;price:number;imageUrl:string;oldPrice:number|null};
export type HistoryRow={id:string;type:'konsultasi'|'pesanan'|'bmi'|'asuransi';title:string;description:string;status:string;date:string};
