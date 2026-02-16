export class User {
    private readonly id: string;
    private readonly name: string;

    constructor(id: string, name: string) {
        if (!name || name.trim() === '') {
            throw new Error('O nome é obrigatório.');
        }

        if (!id || id.trim() === '') {
            throw new Error('O ID é obrigatório.');
        }
        this.id = id;
        this.name = name;
    }

    getId(): string {
        return this.id;
    }

    getName(): string {
        return this.name;
    }
}