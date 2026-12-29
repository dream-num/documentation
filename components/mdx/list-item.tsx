import type { ComponentProps } from 'react'
import { Children, isValidElement } from 'react'
import { TaskCheckbox } from './task-checkbox'

export function DocsListItem({ children, ...props }: ComponentProps<'li'>) {
  if (props.className?.split(' ').includes('task-list-item')) {
    const [input, ...label] = Children.toArray(children)
    if (isValidElement<ComponentProps<'input'>>(input) && input.type === 'input' && input.props.type === 'checkbox') {
      return (
        <li {...props}>
          <label>
            <TaskCheckbox defaultChecked={Boolean(input.props.checked)} />
            <span>{label}</span>
          </label>
        </li>
      )
    }
  }
  return <li {...props}>{children}</li>
}
