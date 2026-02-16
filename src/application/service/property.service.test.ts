import { Property } from "../../domain/entities/property";
import { FakePropertyRepository } from "../infrastructure/repositories/fake_property_repository";
import { PropertyService } from './property.service'
describe('Property Service', () => {
    let propertyService: PropertyService;
    let fakePropertyRepository: FakePropertyRepository;

    beforeEach(() => {
        fakePropertyRepository = new FakePropertyRepository()
        propertyService = new PropertyService(fakePropertyRepository)
    })

     it('deve retornar null quando um ID inválido for passado', async () => {
        const property = await propertyService.findPropertyById("999")
        expect(property).toBeNull()
    })

     it('deve retornar uma propriedade quando um ID válido for passado', async () => {
        const user = await propertyService.findPropertyById("1")
        expect(user).not.toBeNull()
        expect(user?.getId()).toBe("1")
        expect(user?.getName()).toBe("Casa de Praia")
    })

    it('deve salvar uma nova  propriedade usando repositório fake e buscando novamente', async () => {
            const newProperty = new Property("3", "Test Property", "Minha Propriedade", 3, 200);
            await fakePropertyRepository.save(newProperty)
    
            const property = await propertyService.findPropertyById("3")
    
            expect(property).not.toBeNull()
            expect(property?.getId()).toBe("3")
            expect(property?.getName()).toBe("Test Property")
        })
})