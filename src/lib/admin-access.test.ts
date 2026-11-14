import { describe,it,expect } from "vitest";
import { canOpen } from "./access";
describe("Admin permissions",()=>{
 it("keeps owner access to all CRM modules",()=>{expect(canOpen("/admin/settings",true,[])).toBe(true);expect(canOpen("/admin/team",true,[])).toBe(true);});
 it("denies team access to owner settings",()=>{expect(canOpen("/admin/settings",false,["bookings"])).toBe(false);});
 it("only permits assigned team modules",()=>{expect(canOpen("/admin/bookings",false,["bookings"])).toBe(true);expect(canOpen("/admin/invoices",false,["bookings"])).toBe(false);});
 it("allows a portal user to open their own profile",()=>{expect(canOpen("/admin/profile",false,[])).toBe(true);});
});