class RecorridoArbol {

    recorrerArbol(nodo) {
        const etiqueta = nodo.tipo && nodo.tipo !== ''
            ? `${nodo.simbolo} (${nodo.tipo})`
            : nodo.simbolo || nodo.valor || '';

        let html = `<ul><li data-jstree='{ "opened" : true }'>${etiqueta}\n`;

        const hijos = nodo.hijos || [];
        for (const hijo of hijos) {
            html += this.recorrerArbol(hijo);
        }

        html += `</li></ul>\n`;
        return html;
    }

    generarHTMLArbol(arbol) {
        if (!arbol) return '<p>No hay árbol disponible</p>';
        return `<div id="jstree_arbol">\n${this.recorrerArbol(arbol)}\n</div>`;
    }
}

module.exports = RecorridoArbol;