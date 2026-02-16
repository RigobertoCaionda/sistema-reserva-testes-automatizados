import { Booking } from "../entities/booking";

export interface BookingRepository {
    save(property: Booking): Promise<void>
    findById(id: string): Promise<Booking | null>
}