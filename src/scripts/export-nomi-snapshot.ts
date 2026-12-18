import { loadNomiSnapshots } from "@/lib/nomi-source";

const result = await loadNomiSnapshots();
console.log(JSON.stringify(result, null, 2));
