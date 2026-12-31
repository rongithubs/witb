import React from 'react';
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PlayerPhoto } from '../ui/PlayerPhoto';
import { PhotoCreditsList } from '../PhotoCreditsList';
import { PLAYER_PHOTOS } from '@/lib/player-photos';

const listedPlayer = PLAYER_PHOTOS['scottie scheffler'];
const unlistedName = 'Sample Golfer';

describe('PlayerPhoto', () => {
  test('shows initials when the player has no listed photo', () => {
    render(<PlayerPhoto name={unlistedName} size="xs" />);

    expect(screen.getByText('SG')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  test('puts the photographer, license and source behind the info mark', () => {
    render(<PlayerPhoto name={listedPlayer.player} size="xs" />);

    const infoMark = screen.getByRole('button', { name: `Photo credit for ${listedPlayer.player}` });
    const credit = screen.getByRole('tooltip');

    expect({
      describedBy: infoMark.getAttribute('aria-describedby'),
      text: credit.textContent,
      licenseHref: screen.getByRole('link', { name: listedPlayer.license }).getAttribute('href'),
    }).toEqual({
      describedBy: credit.id,
      text: `Photo: ${listedPlayer.author}, ${listedPlayer.license}, via Wikimedia Commons (cropped)`,
      licenseHref: listedPlayer.licenseUrl,
    });
  });

  test('keeps the closed credit box out of the layout so phones never scroll sideways', () => {
    render(<PlayerPhoto name={listedPlayer.player} size="podium" />);

    expect(screen.getByRole('tooltip').classList.contains('hidden')).toBe(true);
  });

  test('sits the info mark on the edge of the round photo, with no baseline gap under it', () => {
    render(<PlayerPhoto name={listedPlayer.player} size="podium" />);
    const infoMark = screen.getByRole('button', { name: `Photo credit for ${listedPlayer.player}` });

    expect([
      ['bottom-[14.6%]', 'right-[14.6%]', 'translate-x-1/2', 'translate-y-1/2'].every((c) => infoMark.classList.contains(c)),
      infoMark.parentElement?.classList.contains('align-top'),
    ]).toEqual([true, true]);
  });

  test('leaves the info mark off when credit is hidden', () => {
    render(<PlayerPhoto name={listedPlayer.player} showCredit={false} />);

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});

describe('PhotoCreditsList', () => {
  test('credits every listed photo by player, in name order', () => {
    render(<PhotoCreditsList />);

    const expected = Object.values(PLAYER_PHOTOS)
      .sort((a, b) => a.player.localeCompare(b.player))
      .map((photo) => `${photo.player}Photo: ${photo.author}, ${photo.license}, via Wikimedia Commons${photo.cropped ? ' (cropped)' : ''}`);

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(expected);
  });
});
