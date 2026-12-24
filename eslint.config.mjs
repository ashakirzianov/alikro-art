import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import stylisticTs from '@stylistic/eslint-plugin-ts'
import parserTs from '@typescript-eslint/parser'

const eslintConfig = [
    ...nextCoreWebVitals,
    ...nextTypescript,
    {
        plugins: {
            '@stylistic/ts': stylisticTs
        },
        languageOptions: {
            parser: parserTs,
        },
        rules: {
            '@stylistic/ts/semi': ['error', 'never'],
            'no-unreachable': 'off',
            '@typescript-eslint/no-unused-vars': ['error', {
                ignoreRestSiblings: true,
                destructuredArrayIgnorePattern: '^_',
                argsIgnorePattern: '^_',
            }],
        }
    },
]

export default eslintConfig
