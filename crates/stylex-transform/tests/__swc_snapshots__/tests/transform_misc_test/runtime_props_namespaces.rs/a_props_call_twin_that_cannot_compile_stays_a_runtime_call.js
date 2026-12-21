import * as stylex from '@stylexjs/stylex';
const styles = {
    inv: {
        kMwMTN: "xju2f9n",
        $$css: true
    }
};
export function T({ x, focus }) {
    const a = <Link linkStyleProps={{
        ...stylex.props(styles.inv, x),
        ...focus
    }}/>;
    return <div {...stylex.props(styles.inv, x)}>{a}</div>;
}
