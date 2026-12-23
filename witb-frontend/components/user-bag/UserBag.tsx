'use client'

import { useState } from 'react'
import { useAuth } from '@/providers/auth-provider'
import { useUserBag } from '@/hooks/useUserBag'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Target } from 'lucide-react'
import { AddEquipmentForm } from './AddEquipmentForm'
import { UserWITBItemList } from './UserWITBItemList'
import { ClubSilhouette } from "@/components/ui/ClubSilhouette";

export function UserBag() {
  const { user } = useAuth()
  const { data: bagData, error, isLoading, refetch } = useUserBag()
  const [showAddForm, setShowAddForm] = useState(false)

  if (!user) {
    return (
      <div className="bg-accent border border-flag/50 rounded-lg p-6">
        <div className="text-center">
          <Target className="h-12 w-12 text-flag mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-flag mb-2">
            Sign In Required
          </h3>
          <p className="text-flag">
            Sign in to track your golf equipment and performance data!
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/40 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-destructive mb-2">
          Error Loading Your Bag
        </h3>
        <p className="text-destructive mb-4">
          <strong>Error:</strong> {error.message || 'Unable to load your equipment. Please try again.'}
        </p>
        {error && (
          <details className="mt-2 text-xs text-destructive">
            <summary>Debug Info</summary>
            <pre className="mt-1 p-2 bg-destructive/10 rounded text-xs overflow-auto">
              {JSON.stringify(error, null, 2)}
            </pre>
          </details>
        )}
        <Button onClick={() => refetch()} variant="outline" size="sm">
          Try Again
        </Button>
      </div>
    )
  }

  const getBagStats = () => {
    if (!bagData || bagData.items.length === 0) return null

    const categories = bagData.items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const newestItem = bagData.items.reduce((newest, item) => {
      const itemDate = new Date(item.created_at || 0)
      const newestDate = new Date(newest?.created_at || 0)
      return itemDate > newestDate ? item : newest
    }, null as typeof bagData.items[0] | null)

    const totalValue = bagData.items.reduce((sum, item) =>
      sum + (item.purchase_price || 0), 0
    )

    return { categories, newestItem, totalValue }
  }

  const stats = getBagStats()

  return (
    <div className="space-y-6">
      {/* Enhanced My Equipment Card */}
      <Card className="border-0">
        {/* Header Section */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                <Target className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">My Equipment</h3>
                <p className="text-sm text-muted-foreground">
                  {bagData ? `${bagData.total} ${bagData.total === 1 ? 'club' : 'clubs'} in your bag` : 'Loading...'}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowAddForm(true)}
              size="sm"
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200"
            >
              <Plus className="h-4 w-4" />
              Add Equipment
            </Button>
          </div>

          {/* Stats Grid */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Total Clubs */}
              <div className="bg-card rounded-lg p-3 border border-border">
                <div className="text-2xl font-bold text-flag">
                  {bagData?.total || 0}
                </div>
                <div className="text-xs text-muted-foreground font-medium">
                  Total Clubs
                </div>
              </div>

              {/* Categories */}
              <div className="bg-card rounded-lg p-3 border border-border">
                <div className="text-2xl font-bold text-flag">
                  {Object.keys(stats.categories).length}
                </div>
                <div className="text-xs text-muted-foreground font-medium">
                  Categories
                </div>
              </div>

              {/* Total Value */}
              {stats.totalValue > 0 && (
                <div className="bg-card rounded-lg p-3 border border-border">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    ${Math.round(stats.totalValue)}
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">
                    Total Value
                  </div>
                </div>
              )}

              {/* Newest Addition */}
              {stats.newestItem && (
                <div className="bg-card rounded-lg p-3 border border-border">
                  <div className="text-sm font-bold text-flag truncate">
                    {stats.newestItem.brand}
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">
                    Latest Addition
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-6">

        {/* Add Equipment Form */}
        {showAddForm && (
          <div className="mb-6 p-4 bg-muted rounded-lg">
            <AddEquipmentForm
              onSuccess={() => {
                setShowAddForm(false)
                refetch()
              }}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-48 mx-auto mb-2"></div>
              <div className="h-3 bg-muted rounded w-32 mx-auto"></div>
            </div>
          </div>
        )}

        {/* Enhanced Empty State */}
        {!isLoading && bagData && bagData.items.length === 0 && (
          <div className="text-center py-12">
            <ClubSilhouette
              category="Driver"
              className="mx-auto mb-6 h-16 w-auto text-muted-foreground/40"
            />
            <h4 className="text-xl font-bold text-foreground mb-2">
              Your bag is empty
            </h4>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Add the clubs you play to set your bag out next to the pros&apos;.
            </p>

            {/* Quick Start Options */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
              <Button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                Add Your First Club
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 border-flag/50 text-flag hover:bg-accent"
              >
                <Target className="h-4 w-4" />
                Start with Driver
              </Button>
            </div>

            {/* Popular Categories */}
            <div className="max-w-md mx-auto">
              <p className="text-sm text-muted-foreground mb-3">Popular categories to start with:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {['Driver', 'Iron', 'Wedge', 'Putter'].map((category) => (
                  <span
                    key={category}
                    className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Equipment List */}
        {!isLoading && bagData && bagData.items.length > 0 && (
          <UserWITBItemList items={bagData.items} onUpdate={refetch} />
        )}
        </div>
      </Card>
    </div>
  )
}