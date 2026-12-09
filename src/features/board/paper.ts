function hash(id:string):number{
    let h= 0;
    for(const ch of id){
        h=(h*31 + ch.charCodeAt(0)) >>> 0;
    }
    return h
}

export const paperVariant=(id:string): 0|1|2=>(hash(id)%3) as 0|1|2;
export const paperTilt=(id:string):number=>((hash(id)%7)-3)* 0.5;