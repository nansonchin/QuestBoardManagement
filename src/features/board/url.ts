
export type BoardMode = "kanban" | "board";

export function boardUrl(mode:BoardMode,questId?:string):string{
    const params = new URLSearchParams({view:mode})
    if(questId) params.set("quest",questId)
          return `/?${params.toString()}`;

}