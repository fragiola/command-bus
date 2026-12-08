import {
    type AsyncAction,
    createCommand,
    createCommandComposables,
} from "@fragiola/command-bus-vue";

/**
 * The whole shop behind one object. Each command calls the server, and each answers "what if it
 * is called again?" differently: the answer is declared once, where the command is handled
 * (use-shop.ts), and no button has to think about it.
 */
export interface Actions {
    catalog: {
        /** The ids of the products that match a term. */
        search: AsyncAction<string, string[]>;
    };
    cart: {
        /** Adds one unit of a product, by id. */
        add: AsyncAction<string>;
    };
    coupon: {
        /** Applies a code and answers the percentage it takes off (0: not a coupon). */
        check: AsyncAction<string, number>;
    };
    shipping: {
        /** Asks the carrier for a price. */
        estimate: AsyncAction<undefined, number>;
    };
    order: {
        /** Places the order and answers its number. */
        place: AsyncAction<undefined, number>;
    };
}

// One bus for the app, created once, with its composables next to it.
export const command = createCommand<Actions>();
export const actions = command.actions;
export const { useHandle, useTransition } = createCommandComposables(command);
