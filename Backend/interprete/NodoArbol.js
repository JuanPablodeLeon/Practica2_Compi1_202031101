class NodoArbol{
    constructor(valor, tipo = ''){
        this.id = 0;
        this.valor = valor;
        this.tipo = tipo;
        this.hijos = [];
    }

    getValor(){
        return this.valor;
    }

    getTipo(){
        return this.tipo;
    }

    agregarHijo(hijo){
        this.hijos.push(hijo);
    }
}

module.exports = NodoArbol;