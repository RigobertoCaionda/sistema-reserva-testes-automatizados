import { CreateBookingDto } from '../dtos/create_booking.dto'
import { Booking } from '../../domain/entities/booking'
import { FakeBookingRepository } from '../infrastructure/repositories/fake_booking_repository'
import { BookingService } from './booking.service'
import { PropertyService } from './property.service'
import { UserService } from './user.service'

jest.mock("./property.service")
jest.mock("./user.service")

describe('BookingService', () => {
    let fakeBookingRepository: FakeBookingRepository;
    let bookingService: BookingService;

    // Mocando Property Service e UserService
    let mockPropertyService: jest.Mocked<PropertyService>
    let mockUserService: jest.Mocked<UserService>

    beforeEach(() => {
        const mockPropertyRepository = {} as any;
        const mockUserRepository = {} as any;

        mockPropertyService = new PropertyService(
            mockPropertyRepository
        ) as jest.Mocked<PropertyService>

        mockUserService = new UserService(
            mockUserRepository
        ) as jest.Mocked<UserService>

        fakeBookingRepository = new FakeBookingRepository()
        bookingService = new BookingService(
            fakeBookingRepository,
            mockPropertyService,
            mockUserService
        )
    })
    it('deve criar uma reserva usando repositório fake', async () => {
        // Isso é para isolar os testes, como estamos testando booking, então mocamos os resultados de property e user para virem padronizados
        const mockProperty = {
            getId: jest.fn().mockReturnValue("1"),
            isAvailable: jest.fn().mockReturnValue(true),
            validateGuestCount: jest.fn(),
            calculateTotalPrice: jest.fn().mockReturnValue(500),
            addBooking: jest.fn()
        } as any
        const mockUser = {
            getId: jest.fn().mockReturnValue("1"),
        } as any

        // Forçando resultado de property e de booking
        mockPropertyService.findPropertyById.mockResolvedValue(mockProperty)
        mockUserService.findUserById.mockResolvedValue(mockUser)

        const bookingDto: CreateBookingDto = {
            propertyId: "1",
            endDate: new Date("2024-12-25"),
            startDate: new Date("2024-12-20"),
            guestCount: 2,
            guestId: "1"
        }

        const result = await bookingService.createBooking(bookingDto)

        expect(result).toBeInstanceOf(Booking)
        expect(result.getStatus()).toBe("CONFIRMED")
        expect(result.getTotalPrice()).toBe(500)

        const savedBooking = await fakeBookingRepository.findById(result.getId())
        expect(savedBooking).not.toBeNull()
        expect(savedBooking?.getId()).toBe(result.getId())
    })

     it('deve lançar um erro quando a propriedade não for encontrada', async () => {
        // Forçando o resultado a ser nulo
        mockPropertyService.findPropertyById.mockResolvedValue(null)
        

        const bookingDto: CreateBookingDto = {
            propertyId: "1",
            endDate: new Date("2024-12-25"),
            startDate: new Date("2024-12-20"),
            guestCount: 2,
            guestId: "1"
        }

       await expect(bookingService.createBooking(bookingDto)).rejects.toThrow(
        "Propriedade não encontrada."
       )
    })

    it('deve lançar um erro quando um usuário não for encontrada', async () => {
        // Primeiro escapa o erro de propriedade não encontrada e só depois cai no erro de user não encontrado
        const mockProperty = {
            getId: jest.fn().mockReturnValue("1")
        } as any

        // Forçando o resultado a ser nulo
        mockPropertyService.findPropertyById.mockResolvedValue(mockProperty)
        mockUserService.findUserById.mockResolvedValue(null)
        

        const bookingDto: CreateBookingDto = {
            propertyId: "1",
            endDate: new Date("2024-12-25"),
            startDate: new Date("2024-12-20"),
            guestCount: 2,
            guestId: "1"
        }

       await expect(bookingService.createBooking(bookingDto)).rejects.toThrow(
        "Usuário não encontrado."
       )
    })

    it('deve lançar um erro ao tentar criar reserva para um período já reservado', async () => {
        const mockProperty = {
            getId: jest.fn().mockReturnValue("1"),
            isAvailable: jest.fn().mockReturnValue(true),
            validateGuestCount: jest.fn(),
            calculateTotalPrice: jest.fn().mockReturnValue(500),
            addBooking: jest.fn()
        } as any

        const mockUser = {
            getId: jest.fn().mockReturnValue("1"),
        } as any

        mockPropertyService.findPropertyById.mockResolvedValue(mockProperty)
        mockUserService.findUserById.mockResolvedValue(mockUser)

        const bookingDto: CreateBookingDto = {
            propertyId: "1",
            endDate: new Date("2024-12-25"),
            startDate: new Date("2024-12-20"),
            guestCount: 2,
            guestId: "1"
        }

        const result = await bookingService.createBooking(bookingDto)
        mockProperty.isAvailable.mockReturnValue(false);
        mockProperty.addBooking.mockImplementationOnce(() => {
            throw new Error("A propriedade não está disponível para o período selecionado.")
        })

         await expect(bookingService.createBooking(bookingDto)).rejects.toThrow(
        "A propriedade não está disponível para o período selecionado."
       )
    })

    it('deve cancelar uma reserva existente usando o repositório fake', async () => {
        const mockProperty = {
            getId: jest.fn().mockReturnValue("1"),
            isAvailable: jest.fn().mockReturnValue(true),
            validateGuestCount: jest.fn(),
            calculateTotalPrice: jest.fn().mockReturnValue(500),
            addBooking: jest.fn()
        } as any

        const mockUser = {
            getId: jest.fn().mockReturnValue("1"),
        } as any

        mockPropertyService.findPropertyById.mockResolvedValue(mockProperty)
        mockUserService.findUserById.mockResolvedValue(mockUser)

        const bookingDto: CreateBookingDto = {
            propertyId: "1",
            endDate: new Date("2024-12-25"),
            startDate: new Date("2024-12-20"),
            guestCount: 2,
            guestId: "1"
        }

        const booking = await bookingService.createBooking(bookingDto)

        const spyFindById = jest.spyOn(fakeBookingRepository, "findById")
        
        await bookingService.cancelBooking(booking.getId())

        const canceledBooking = await fakeBookingRepository.findById(booking.getId());

        expect(canceledBooking?.getStatus()).toBe("CANCELLED")
        // Garantir que o spy está sendo chamado com o id do booking que estamos trabalhando.
        expect(spyFindById).toHaveBeenCalledWith(booking.getId())
        expect(spyFindById).toHaveBeenCalledTimes(2)
        spyFindById.mockRestore()
    })

    it("deve retornar um erro ao tentar cancelar uma reserva inexistente", async () => {
        const bookingId = "invalid-id";
        await expect(bookingService.cancelBooking(bookingId)).rejects.toThrow(
            "Reserva não encontrada."
        )
    })
})