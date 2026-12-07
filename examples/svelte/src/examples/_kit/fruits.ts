const FRUITS = [
    "Apple",
    "Apricot",
    "Banana",
    "Blueberry",
    "Cherry",
    "Grape",
    "Kiwi",
    "Lemon",
    "Mandarin",
    "Mango",
    "Orange",
    "Papaya",
    "Peach",
    "Pear",
    "Pineapple",
    "Plum",
    "Strawberry",
];

/** The fruits whose name contains the term, whatever its case. Nothing for an empty term. */
export function findFruits(term: string): string[] {
    const wanted = term.trim().toLowerCase();
    if (!wanted) return [];

    return FRUITS.filter((fruit) => fruit.toLowerCase().includes(wanted));
}
