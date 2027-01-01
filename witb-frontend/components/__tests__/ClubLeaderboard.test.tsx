import { describe, expect, test, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClubLeaderboard } from '../ClubLeaderboard';
import { useLeaderboardData } from '@/hooks/useLeaderboardData';
import type { LeaderboardData } from '@/hooks/useLeaderboardData';
import { validateLeaderboardData } from '@/lib/leaderboard-utils';
import { useBrandShare } from '@/hooks/useBrandShare';
import type { BrandShareResponse } from '@/types/schemas';

vi.mock('@/hooks/useBrandShare', () => ({
  useBrandShare: vi.fn()
}));

// Mock the hook
vi.mock('@/hooks/useLeaderboardData', () => ({
  useLeaderboardData: vi.fn()
}));

// Mock the utils
vi.mock('@/lib/leaderboard-utils', async () => {
  const actual = await vi.importActual('@/lib/leaderboard-utils');
  return {
    ...actual,
    validateLeaderboardData: vi.fn()
  };
});

describe('ClubLeaderboard', () => {
  const mockUseLeaderboardData = vi.mocked(useLeaderboardData);
  const mockValidateLeaderboardData = vi.mocked(validateLeaderboardData);

  const mockLeaderboardData: LeaderboardData = {
    categories: {
      'Driver': [
        {
          brand: 'Titleist',
          model: 'TSR3',
          count: 15,
          percentage: 30.0,
          rank: 1,
          brand_url: 'https://titleist.com'
        }
      ],
      'Iron': [
        {
          brand: 'Ping',
          model: 'i230',
          count: 12,
          percentage: 24.0,
          rank: 1,
          brand_url: 'https://ping.com'
        }
      ],
      'Putter': [
        {
          brand: 'Scotty Cameron',
          model: 'Newport 2',
          count: 10,
          percentage: 20.0,
          rank: 1,
          brand_url: 'https://scottycameron.com'
        }
      ]
    },
    total_categories: 3,
    total_unique_combinations: 15
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockValidateLeaderboardData.mockReturnValue(true);
  });

  test('renders loading skeleton when loading', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: undefined,
      error: null,
      isLoading: true,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);

    expect(screen.getByRole('status', { name: 'Loading leaderboard' })).toBeInTheDocument();
  });

  test('renders error state with retry button', async () => {
    const mockRefetch = vi.fn();
    const mockError = new Error('Network error');
    
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: undefined,
      error: mockError,
      isLoading: false,
      isEmpty: true,
      refetch: mockRefetch
    });

    render(<ClubLeaderboard />);
    
    expect(screen.getByText('Failed to load leaderboard data')).toBeInTheDocument();
    expect(screen.getByText('Network error')).toBeInTheDocument();
    
    const retryButton = screen.getByRole('button', { name: /retry/i });
    await userEvent.click(retryButton);
    expect(mockRefetch).toHaveBeenCalledOnce();
  });

  test('renders invalid data state', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: { invalid: 'data' } as unknown as LeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });
    mockValidateLeaderboardData.mockReturnValue(false);

    render(<ClubLeaderboard />);
    
    expect(screen.getByText('Invalid data received')).toBeInTheDocument();
    expect(screen.getByText('The server returned malformed data. Please try again.')).toBeInTheDocument();
  });

  test('renders no data state', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: {
        categories: {},
        total_categories: 0,
        total_unique_combinations: 0
      },
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);
    
    expect(screen.getByText('No leaderboard data available')).toBeInTheDocument();
  });

  test('renders leaderboard with data', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);

    expect(screen.getByText('Club Usage Leaderboard')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('All Categories');
  });

  test('puts the category filter inside the list tile so its top lines up with the ranking tile', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);
    const tile = screen.getByRole('combobox').closest('.tile');

    expect([tile !== null, tile?.querySelector('ul') !== null]).toEqual([true, true]);
  });

  test('shows category data when specific category is selected', async () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Driver' }));

    await waitFor(() => {
      expect(screen.getByText('TSR3')).toBeInTheDocument();
      expect(screen.getByText('In 30% of tour bags')).toBeInTheDocument();
      expect(screen.queryByText('i230')).not.toBeInTheDocument();
    });
  });

  test('renders champion cards with special styling', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);
    
    // All items in mock data have rank 1, so they should all be champions
    const rankBadges = screen.getAllByText('#1');
    expect(rankBadges.length).toBeGreaterThan(0);
  });

  test('renders footer attribution', () => {
    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);
    
    expect(screen.getByText('Data from professional tours')).toBeInTheDocument();
  });

  test('handles brand URL clicks', async () => {
    // Mock window.open
    const mockOpen = vi.fn();
    vi.stubGlobal('open', mockOpen);

    mockUseLeaderboardData.mockReturnValue({
      leaderboardData: mockLeaderboardData,
      error: null,
      isLoading: false,
      isEmpty: false,
      refetch: vi.fn()
    });

    render(<ClubLeaderboard />);

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Driver' }));

    const brandSiteButton = await screen.findByRole('button', { name: /brand site/i });
    await userEvent.click(brandSiteButton);

    expect(mockOpen).toHaveBeenCalledWith('https://titleist.com', '_blank');

    vi.unstubAllGlobals();
  });

  describe('Clubs and Brands switch', () => {
    const BRAND_SHARE: BrandShareResponse = {
      brands: [
        { brand: 'Titleist', count: 40, players: 20, percentage: 40, rank: 1 },
        { brand: 'TaylorMade', count: 35, players: 18, percentage: 35, rank: 2 },
        { brand: 'Callaway', count: 25, players: 9, percentage: 25, rank: 3 },
      ],
      total_pieces: 100,
      total_bags: 30,
    };

    beforeEach(() => {
      mockUseLeaderboardData.mockReturnValue({
        leaderboardData: mockLeaderboardData,
        error: null,
        isLoading: false,
        isEmpty: false,
        refetch: vi.fn()
      });
      vi.mocked(useBrandShare).mockReturnValue({ brandShare: BRAND_SHARE, error: undefined, isLoading: false });
    });

    test('starts on Clubs and does not ask for brands until Brands is pressed', () => {
      render(<ClubLeaderboard />);

      expect([
        screen.getByRole('button', { name: 'Clubs' }).getAttribute('aria-pressed'),
        screen.getByRole('button', { name: 'Brands' }).getAttribute('aria-pressed'),
        vi.mocked(useBrandShare).mock.calls.length,
      ]).toEqual(['true', 'false', 0]);
    });

    test('pressing Brands swaps the club list for the brand web and each brand share, and Clubs brings the list back', async () => {
      const user = userEvent.setup();
      render(<ClubLeaderboard />);

      await user.click(screen.getByRole('button', { name: 'Brands' }));
      const brandsShown = [
        screen.getByRole('img', { name: /Titleist 40 percent, TaylorMade 35 percent, Callaway 25 percent/ }) !== null,
        screen.getByText('Share of every club, ball and putter in 30 bags. Grips left out.') !== null,
        screen.queryByText('i230'),
      ];
      await user.click(screen.getByRole('button', { name: 'Clubs' }));

      expect([brandsShown, screen.getByText('i230') !== null, screen.queryByRole('img', { name: /percent/ })]).toEqual([
        [true, true, null],
        true,
        null,
      ]);
    });

    test('the Clubs and Brands switch sits in the filter row, so the tile starts with the same row as the ranking tile', () => {
      render(<ClubLeaderboard />);
      const row = screen.getByRole('group', { name: 'Show' }).parentElement;
      const tile = screen.getByRole('combobox').closest('.tile');

      expect([row?.contains(screen.getByRole('combobox')), tile?.firstElementChild === row]).toEqual([true, true]);
    });

    test('Brands view is as tall as the web and its shares, not held at the height of the club list', async () => {
      const CLUB_LIST_HEIGHT_PX = 400;
      const offsetHeight = vi
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockReturnValue(CLUB_LIST_HEIGHT_PX);
      const user = userEvent.setup();
      render(<ClubLeaderboard />);

      await user.click(screen.getByRole('button', { name: 'Brands' }));
      const heldHeights = [screen.getByTestId('club-usage-body'), ...screen.getByTestId('club-usage-body').querySelectorAll('*')]
        .map((el) => (el as HTMLElement).style.minHeight)
        .filter(Boolean);
      offsetHeight.mockRestore();

      expect(heldHeights).toEqual([]);
    });

    test('the category filter narrows the brand split too', async () => {
      const user = userEvent.setup();
      render(<ClubLeaderboard />);

      await user.click(screen.getByRole('button', { name: 'Brands' }));
      await user.click(screen.getByRole('combobox'));
      await user.click(screen.getByRole('option', { name: 'Driver' }));

      expect(vi.mocked(useBrandShare).mock.calls.at(-1)).toEqual(['Driver']);
    });
  });
});
