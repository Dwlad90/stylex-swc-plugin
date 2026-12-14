import * as stylex from '@stylexjs/stylex';
export function T({ focus }) {
    const b = <button className="xju2f9n"/>;
    const a = <Link linkStyleProps={{
        ...{
            className: "xju2f9n"
        },
        ...focus
    }}/>;
    return <>{a}{b}</>;
}
