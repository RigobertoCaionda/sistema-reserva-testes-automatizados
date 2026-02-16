# Para instalar o typescript e o jest no projeto:  npm install --save-dev jest @types/jest ts-jest typescript

# Para trabalhar com o jest precisamos também criar um arquivo de configuração que vai se chamar jest.config.js:
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/*.test.ts'],
    moduleFileExtensions: ['ts', 'js']
}


# O ideal quando se está a criar testes é triangular as opções, ou seja, em vez de colocar apenas um expect, coloque mais para evitar falsos positivos.