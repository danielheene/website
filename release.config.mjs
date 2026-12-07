/**
 * semantic-release configuration.
 *
 * Only main commits its release (CHANGELOG.md, package.json). The App pushes that commit with
 * `git push`, which GitHub leaves unverified (only commits made through its API are signed for
 * an App), and every develop → main PR would then carry unsigned commits. Release candidates on
 * develop therefore get a tag and a GitHub prerelease, nothing committed; package.json is still
 * bumped in the runner's checkout, where the workflow reads the version.
 */
const isMain = process.env.GITHUB_REF_NAME === 'main'

/** @type {import('semantic-release').GlobalConfig} */
export default {
  branches: [
    'main',
    // develop cuts release candidates (e.g. 1.13.0-rc.1) ahead of the next main release
    {
      name: 'develop',
      prerelease: 'rc',
      channel: 'rc',
    },
  ],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    ...(isMain
      ? [
          [
            '@semantic-release/changelog',
            {
              changelogFile: 'CHANGELOG.md',
            },
          ],
        ]
      : []),
    [
      '@semantic-release/npm',
      {
        npmPublish: false,
      },
    ],
    ...(isMain
      ? [
          [
            '@semantic-release/git',
            {
              assets: ['package.json', 'CHANGELOG.md'],
              message: 'chore(release): ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}',
            },
          ],
        ]
      : []),
    '@semantic-release/github',
  ],
}
