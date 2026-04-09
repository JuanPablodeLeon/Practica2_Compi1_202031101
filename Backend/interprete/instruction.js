class Instruction{
    constructor(typeValue, line, column){
        this.typeValue = typeValue;
        this.line = line;
        this.column = column;
    }

    interpeter(tree, table){
        throw new Error ('Error')
    }
}

module.exports = Instruction;