const TypeData = {
    INTEGER: 'INTEGER',
    DECIMAL: 'DECIMAL',
    BOOLEAN: 'BOOLEAN',
    STRING: 'STRING',
    VOID: 'VOID'
};

class Type {
    constructor(typeData) {
        this.typeData = typeData;
    }
}

class Token {
    constructor(lexema, type, line, column) {
        this.lexema = lexema;
        this.type = type;
        this.line = line;
        this.column = column;
    }
}

class SintaxError {
    constructor(type, message, line, column) {
        this.type = type;
        this.message = message;
        this.line = line;
        this.column = column;
    }
}

class Symbol {
    constructor(id, value, typeData) {
        this.id = id;
        this.value = value;
        this.typeData = typeData;
    }
}

class TableSymbol{
    constructor(previousTable = null){
        this.previousTable = previousTable;
        this.currentTable = new Map();
        this.name = '';
    }

    setVariable(symbol){
        const id = symbol.id.toLowerCase();
        if(!this.currentTable.has(id)){
            this.currentTable.set(id, symbol);
            return true;
        }
        return false;
    }

    getVariable(id){
        return this.currentTable.get(id.toLowerCase()) || null;
    }
}

class Tree{
    constructor(instructions){
        this.instructions = instructions || [];
        this.console = '';
        this.error = [];
    }

    print(value){
        this.console += value + '\n';
    }
}

module.exports = {TypeData, Type, Token, SintaxError, Symbol, TableSymbol, Tree};