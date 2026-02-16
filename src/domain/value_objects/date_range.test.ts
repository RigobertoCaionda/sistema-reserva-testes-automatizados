import { DateRange } from "../../../date_range";

describe('DateRange Value Object', () => {
  it('deve lançar um erro se a data de término for anterior à data de início', () => {
    expect(() => {
        new DateRange(new Date('2024-01-10'), new Date('2024-01-01'));
    }).toThrow('A data de término deve ser posterior à data de início.');
  });

  it('deve criar uma instância de DateRange com a data de início e a data de término e verificar o retorno dessas datas', () => {
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-01-10');
    const dateRange = new DateRange(startDate, endDate);

    expect(dateRange.getStartDate()).toBe(startDate);
    expect(dateRange.getEndDate()).toBe(endDate);
  })

  it('deve calcular o total de noites corretamente', () => {
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-01-10');
    const dateRange = new DateRange(startDate, endDate);

    const totalNights = dateRange.getTotalNights();
    expect(totalNights).toBe(9);

    // Isso evita falsos positivos, em vez de testar só com um dado (O expect de cima que dá 9), podemos testar também com outro dado, para garantir que o método está funcionando corretamente.
    const startDate1 = new Date('2024-01-01');
    const endDate1 = new Date('2024-01-02');
    const dateRange1 = new DateRange(startDate1, endDate1);

    const totalNights1 = dateRange1.getTotalNights();
    expect(totalNights1).toBe(1);
  })

  it('deve verificar se dois intervalos de datas se sobrepõem', () => {
    const dateRange1 = new DateRange(new Date('2024-01-01'), new Date('2024-01-10'));
    const dateRange2 = new DateRange(new Date('2024-01-05'), new Date('2024-01-15'));

    const overlaps = dateRange1.overlaps(dateRange2)

    expect(overlaps).toBe(true);
  })

  it('deve lançar erro se a data de término for igual à data de início', () => {
    expect(() => {
        new DateRange(new Date('2024-01-01'), new Date('2024-01-01'));
    }).toThrow('A data de início e término não podem ser iguais.');
  });
});