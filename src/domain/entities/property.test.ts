import { DateRange } from '../../../date_range';
import { Booking } from './booking';
import { Property } from './property';
import { User } from './user';
describe('Property Entity', () => {
    it('deve criar uma instância de Property com todos os atributos', () => {
        const property = new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 4, 200);
        expect(property.getId()).toBe('1');
        expect(property.getName()).toBe('Casa de Praia');
        expect(property.getDescription()).toBe('Uma bela casa na praia');
        expect(property.getMaxGuests()).toBe(4);
        expect(property.getBasePricePerNight()).toBe(200);
    })

    it('deve lançar um erro se o nome for vazio', () => {
        expect(() => {
            new Property('1', '', 'Uma bela casa na praia', 4, 200);
        }).toThrow('O nome é obrigatório.');
    })

    it('deve lançar um erro se o número máximo de hospedes for zero ou negativo', () => {
        expect(() => {
            new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 0, 200);
        }).toThrow('O número máximo de hóspedes deve ser maior que zero.');
    })

    it('deve validar o número máximo de hospedes', () => {
        const property = new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 4, 200);
        expect(() => {
            property.validateGuestCount(5);
        }).toThrow('Número máximo de hóspedes excedido. Máximo permitido: 4');
    })

    it('não deve aplicar desconto para estadias menores que 7 noites', () => {
        const property = new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 4, 200);
       const dateRange = new DateRange(new Date('2024-01-01'), new Date('2024-01-05')); // 4 noites

       const totalPrice = property.calculateTotalPrice(dateRange);
       
       expect(totalPrice).toBe(800);
    })

    it('deve aplicar desconto para estadias de 7 noites ou mais', () => {
        const property = new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 4, 200);
       const dateRange = new DateRange(new Date('2024-01-01'), new Date('2024-01-08')); // 7 noites

       const totalPrice = property.calculateTotalPrice(dateRange);

       expect(totalPrice).toBe(1260); // 7 noites * 200 = 1400, menos 10% = 1260
    })

    it('deve verificar disponibilidade da propriedade', () => {
        const user = new User('1', 'John Doe');
        const property = new Property('1', 'Casa de Praia', 'Uma bela casa na praia', 4, 200);
        const dateRange = new DateRange(new Date('2024-12-20'), new Date('2024-12-25'));
        const dateRange2 = new DateRange(new Date('2024-12-22'), new Date('2024-12-27'));

        new Booking('1', property, user, dateRange, 2);

        expect(property.isAvailable(dateRange)).toBe(false);
        expect(property.isAvailable(dateRange2)).toBe(false);
    })
})