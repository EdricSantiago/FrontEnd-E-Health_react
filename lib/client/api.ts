export async function api<T>(url:string,options?:RequestInit):Promise<T>{
    const response=await fetch(url,{...options,headers:{...(options?.body?{'Content-Type':'application/json'}:{}),...options?.headers},cache:'no-store'});
    const data:unknown=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(typeof data==='object'&&data!==null&&'error' in data?String((data as {error:unknown}).error):'Permintaan gagal');
    return data as T;
}
export const rupiah=(n:number)=>'Rp'+n.toLocaleString('id-ID');
