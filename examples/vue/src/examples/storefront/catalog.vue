<script setup lang="ts">
import { computed, ref } from "vue";
import { aborted } from "./aborted";
import { actions, useTransition } from "./command";
import type { Product } from "./data";
import ProductRow from "./product-row.vue";
import { styles } from "./styles";

const props = defineProps<{ products: Product[]; searches: number }>();

const term = ref("");
const found = ref<string[]>();
const superseded = ref(0);
const searching = useTransition(["catalog.search"]);

function search(event: Event) {
    term.value = (event.target as HTMLInputElement).value;
    // Every keystroke calls the command. A call replaced by a newer one rejects with
    // `superseded`: its results never render, and most never became a request at all.
    actions.catalog.search(term.value).then(
        (ids) => {
            found.value = ids;
        },
        aborted(() => {
            superseded.value++;
        }),
    );
}

const shown = computed(() =>
    props.products.filter(({ id }) => !found.value || found.value.includes(id)),
);
</script>

<template>
    <section data-testid="card" :class="styles.catalog">
        <header :class="styles.header">
            <h2 :class="styles.title">Products</h2>
            <p :class="styles.counters">
                Requests sent
                <output aria-label="Requests sent" :class="styles.counter">
                    {{ searches }}
                </output>
                Calls superseded
                <output aria-label="Calls superseded" :class="styles.counter">
                    {{ superseded }}
                </output>
            </p>
        </header>
        <input
            type="search"
            aria-label="Search products"
            :aria-busy="searching"
            placeholder="Search products…"
            autocomplete="off"
            :class="styles.input"
            :value="term"
            @input="search"
        />
        <ul aria-label="Products" :class="styles.products">
            <ProductRow
                v-for="product in shown"
                :key="product.id"
                :product="product"
            />
        </ul>
        <p v-if="shown.length === 0" :class="styles.hint">
            Nothing matches “{{ term }}”.
        </p>
    </section>
</template>
