<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Services\TemplateSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TemplateController extends Controller
{
    public function update(Request $request, TemplateSettings $settings): RedirectResponse
    {
        Gate::authorize('manage-templates');
        $validated = $request->validate([
            'template' => ['required', 'string', Rule::in(array_keys(config('templates')))],
            'expected_updated_at' => ['present', 'nullable', 'string'],
        ]);
        $settings->update($validated['template'], (int) $request->user()->getAuthIdentifier(), $validated['expected_updated_at']);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'App template updated for everyone.']);

        return back();
    }
}
