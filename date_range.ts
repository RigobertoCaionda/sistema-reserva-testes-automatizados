export class DateRange {
    private readonly start: Date;
    private readonly end: Date;

    constructor(start: Date, end: Date) {

        this.validateDates(start, end);
        
        this.start = start;
        this.end = end;
    }

    getStartDate(): Date {
        return this.start;
    }

    getEndDate(): Date {
        return this.end;
    }

    getTotalNights(): number {
        const timeDiff = this.end.getTime() - this.start.getTime();
        const totalNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
        return totalNights;
    }

    overlaps(other: DateRange): boolean {
        return this.start < other.getEndDate() && this.end > other.getStartDate();
    }

    private validateDates(start: Date, end: Date): void {
        if (start.getTime() === end.getTime()) {
            throw new Error('A data de início e término não podem ser iguais.');
        }
        if (end < start) {
            throw new Error('A data de término deve ser posterior à data de início.');
        }
    }
}