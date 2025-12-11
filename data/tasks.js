export const topicsList = [
    { name: "Додавання", id: "add" },
    { name: "Віднімання", id: "sub" },
    { name: "Множення", id: "mul" },
    { name: "Ділення", id: "div" },
    { name: "Логіка", id: "logic" },
    { name: "Дроби", id: "fractions" }
];

export const tasksDB = {
    add: Array.from({length: 30}, () => {
        const a = Math.floor(Math.random()*20)+1;
        const b = Math.floor(Math.random()*20)+1;
        return { q: `${a} + ${b}`, a: a+b };
    }),

    sub: Array.from({length: 30}, () => {
        const a = Math.floor(Math.random()*40)+10;
        const b = Math.floor(Math.random()*20)+1;
        return { q: `${a} - ${b}`, a: a-b };
    }),

    mul: Array.from({length: 30}, () => {
        const a = Math.floor(Math.random()*12)+2;
        const b = Math.floor(Math.random()*12)+2;
        return { q: `${a} × ${b}`, a: a*b };
    }),

    div: Array.from({length: 30}, () => {
        const b = Math.floor(Math.random()*10)+2;
        const r = Math.floor(Math.random()*15)+2;
        return { q: `${r*b} ÷ ${b}`, a: r };
    }),

    logic: [
        { q: "Що більше: 9 чи 7?", a: 9 },
        { q: "Скільки кутів має квадрат?", a: 4 },
        { q: "2+2*2 = ?", a: 6 },
        ...Array.from({length: 27}, (_, i) => ({
            q: `Число ${i+3} парне? (1=так,0=ні)`,
            a: ((i+3)%2===0) ? 1 : 0
        }))
    ],

    fractions: Array.from({length: 30}, () => {
        let a = Math.floor(Math.random()*8)+1;
        let b = Math.floor(Math.random()*8)+1;
        return { q: `${a}/${b} + ${a}/${b}`, a: (a/b*2).toFixed(2) };
    })
};
