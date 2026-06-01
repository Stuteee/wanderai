import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: trip } = await supabase.from('trips').select('user_id').eq('id', id).single()

  if (!trip || trip.user_id !== user.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { data, error } = await supabase
    .from('itinerary_items')
    .insert({
      trip_id: id,
      day_number: body.day_number,
      order_index: body.order_index ?? 0,
      type: body.type ?? 'activity',
      title: body.title ?? '',
      description: body.description ?? null,
      location_name: body.location_name ?? null,
      lat: body.lat ?? null,
      lng: body.lng ?? null,
      start_time: body.start_time ?? null,
      end_time: body.end_time ?? null,
      estimated_cost: body.estimated_cost ?? null,
      notes: body.notes ?? null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: trip } = await supabase.from('trips').select('user_id').eq('id', id).single()

  if (!trip || trip.user_id !== user.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()

  if (body?.id) {
    const { data, error } = await supabase
      .from('itinerary_items')
      .update({
        ...(body.order_index !== undefined ? { order_index: body.order_index } : {}),
        ...(body.estimated_cost !== undefined ? { estimated_cost: body.estimated_cost } : {}),
      })
      .eq('id', body.id)
      .eq('trip_id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  }

  const updates = Array.isArray(body.updates) ? body.updates : []

  try {
    const updated = [] as unknown[]

    for (const update of updates as { id: string; order_index: number }[]) {
      const { data, error } = await supabase
        .from('itinerary_items')
        .update({ order_index: update.order_index })
        .eq('id', update.id)
        .eq('trip_id', id)
        .select()
        .single()

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      if (data) {
        updated.push(data)
      }
    }

    return NextResponse.json({ success: true, updated })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: trip } = await supabase.from('trips').select('user_id').eq('id', id).single()

  if (!trip || trip.user_id !== user.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const itemId = searchParams.get('id')

  if (!itemId) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const { error } = await supabase.from('itinerary_items').delete().eq('id', itemId).eq('trip_id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
