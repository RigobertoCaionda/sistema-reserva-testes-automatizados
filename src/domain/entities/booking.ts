import { DateRange } from "../../../date_range";
import { FullRefund } from "../cancellation/full_refund";
import { PartialRefund } from "../cancellation/partial_refund";
import { RefundRuleFactory } from "../cancellation/refund_rule_factory";
import { Property } from "./property";
import { User } from "./user";

export class Booking {
    private readonly id: string;
    private readonly property: Property;
    private readonly guest: User;
    private readonly dateRange: DateRange;
    private readonly guestCount: number;
    private  status: 'CONFIRMED' | 'CANCELLED' = 'CONFIRMED';
    private totalPrice: number;

    constructor(
          id: string,
          property: Property,
          guest: User,
          dateRange: DateRange,
          guestCount: number
    ) {
        if (guestCount <= 0) {
            throw new Error('O número de hóspedes deve ser maior que zero.');
        }

        property.validateGuestCount(guestCount);

        if (!property.isAvailable(dateRange)) {
            throw new Error('A propriedade não está disponível para o período selecionado.')
        }
        
        this.id = id;
        this.property = property;
        this.guest = guest;
        this.dateRange = dateRange;
        this.guestCount = guestCount;
        this.totalPrice = property.calculateTotalPrice(dateRange)
        this.status = 'CONFIRMED'

        property.addBooking(this);
    }

    getId(): string {
        return this.id;
    }

    getProperty(): Property {
        return this.property;
    }

    getUser(): User {
        return this.guest;
    }

    getDateRange(): DateRange {
        return this.dateRange;
    }

    getGuestCount(): number {
        return this.guestCount;
    }

    getGuest(): User {
        return this.guest;
    }

    getStatus(): 'CONFIRMED' | 'CANCELLED' {
        return this.status;
    }

    getTotalPrice(): number {
        return this.totalPrice;
    }

    cancel(currentDate: Date): void {
        if (this.status === "CANCELLED") {
            throw new Error("A reserva já foi cancelada.")
        }

        const checkInDate = this.dateRange.getStartDate()
        const timeDiff = checkInDate.getTime() - currentDate.getTime()
        const daysUntillCheckIn = Math.ceil(timeDiff / (1000 * 3600 * 24));

        const refundRule = RefundRuleFactory.getRefundRule(daysUntillCheckIn)

        this.totalPrice = refundRule.calculateRefund(this.totalPrice)

        this.status = "CANCELLED";
    }
}