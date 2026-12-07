import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { FileInput } from '../../../../src/components/data-input/file/FileInput/FileInput'
import { createFileInputItem } from '../../../../src/components/data-input/file/FileInput/fileInputItem'

const meta: Meta<typeof FileInput> = {
  component: FileInput,
}

export default meta
type Story = StoryObj<typeof meta>

export const fileInput: Story = {
  args: {
    initialValue: [],
    interactionMode: 'editable',
    isInvalid: false,
    maxFiles: undefined,
    maxVisualFiles: undefined,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
}

export const fileInputWithFiles: Story = {
  args: {
    initialValue: [
      createFileInputItem({ name: 'lab-results.pdf' }),
      createFileInputItem({ name: 'referral.docx' }),
      createFileInputItem({ name: 'consent.pdf' }),
      createFileInputItem({ name: 'scan.png' }),
    ],
    interactionMode: 'editable',
    isInvalid: false,
    maxFiles: 6,
    maxVisualFiles: 2,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
}

export const fileInputSingleFile: Story = {
  args: {
    initialValue: [],
    interactionMode: 'editable',
    isInvalid: false,
    maxFiles: 1,
    accept: ['.pdf', 'image/png'],
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
}

export const fileInputLimited: Story = {
  args: {
    initialValue: [
      createFileInputItem({ name: 'lab-results.pdf' }),
      createFileInputItem({ name: 'referral.docx' }),
    ],
    interactionMode: 'editable',
    isInvalid: false,
    maxFiles: 3,
    accept: ['.pdf', '.docx', '.png'],
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
}

export const fileInputComposed: Story = {
  args: {
    initialValue: [
      createFileInputItem({ name: 'lab-results.pdf' }),
      createFileInputItem({ name: 'referral.docx' }),
      createFileInputItem({ name: 'consent.pdf' }),
    ],
    interactionMode: 'editable',
    isInvalid: false,
    maxFiles: 4,
    maxVisualFiles: 2,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
  render: (args) => (
    <FileInput.StateManager
      initialValue={args.initialValue}
      interactionMode={args.interactionMode}
      isInvalid={args.isInvalid}
      maxFiles={args.maxFiles}
      onValueChange={args.onValueChange}
      onInteractionEnd={args.onInteractionEnd}
    >
      <FileInput.Layout>
        <FileInput.Input />
        <FileInput.Trigger placeholder="Add files…" maxVisualFiles={args.maxVisualFiles} />
      </FileInput.Layout>
      <FileInput.Menu />
    </FileInput.StateManager>
  ),
}
