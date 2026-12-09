import { describe, expect, it } from "vitest"
import { canTransition } from "../transitions"

describe("canTransition",()=>{
    it("allows the normal forward path",()=>{
        expect(canTransition("POSTED","ACCEPTED")).toBe(true)
        expect(canTransition("ACCEPTED","RUNNING")).toBe(true)
        expect(canTransition("REVIEW","CLEARED")).toBe(true)
    })

    it("blocks skipping steps",()=>{
        expect(canTransition("POSTED","CLEARED")).toBe(false)
        expect(canTransition("ACCEPTED","REVIEW")).toBe(false)
    })

    it("treates CLEARED as final",()=>{
        expect(canTransition("CLEARED","RUNNING")).toBe(false)
    })
})