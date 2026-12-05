import dedent from 'dedent'

const AdjustListViewColumnWIdths = () => {
  const styles = dedent`
    .table th,
    .table td {
      min-width: unset;
      width: fit-content;
      padding-left: 16px;
      padding-right: 16px;
    }

    .table td .drawer-link__cell,
    .table td > span {
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .table th#heading-title,
    .table td.cell-title {
      width: 100%;
    }

    .table th#heading-slug,
    .table td.cell-slug {
      min-width: 250px;
    }

    .table td.cell-slug span {
      display: inline-block;
      background: var(--color-card);
      border-radius: var(--radius-md);
      border: 1px solid rgba(from currentColor r g b / 15%);
      padding: 3px 10px 5px 10px;
      line-height: 1.25;
      user-select: none;
    }

    .table td.cell-interval span::after {
      content: ' mths';
      font-style: italic;
      font-size: 85%;
      opacity: 85%;
    }
  `

  return <style data-list-view-styles>{styles}</style>
}

export default AdjustListViewColumnWIdths
