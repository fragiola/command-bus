<script lang="ts">
    import Caller from "./caller.svelte";
    import Owner from "./owner.svelte";

    let { outcomes }: { outcomes: unknown[] } = $props();
</script>

<!-- the caller dispatches from its `onMount`, to a handler a later sibling registers -->
<Caller {outcomes} />
<Owner />
