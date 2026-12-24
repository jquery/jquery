import { jQuery } from "../core.js";
import { nodeName } from "../core/nodeName.js";

export function getAll( context, tag ) {

	// Support: IE <=9 - 11+
	// Use typeof to avoid zero-argument method invocation on host objects (trac-15151)
	var ret;
	var templates;
	var i;

	if ( typeof context.querySelectorAll !== "undefined" ) {

		// Note: we don't escape the tag here as we only pass
		// ones that don't require escaping. As soon as that changes,
		// wrap `tag` with `jQuery.escapeSelector`.
		ret = context.querySelectorAll( tag || "*" );

	} else {
		ret = [];
	}

	if ( tag === "script" && typeof context.querySelectorAll !== "undefined" ) {

		// Scripts inside template content are not descendants of the
		// template element, so querySelectorAll above cannot find them.
		// Recurse into template content so that, e.g., parseHTML can
		// drop them unless keepScripts is set.
		templates = [];
		if ( nodeName( context, "template" ) && context.content ) {
			templates.push( context );
		}
		jQuery.merge( templates, context.querySelectorAll( "template" ) );

		if ( templates.length ) {
			ret = jQuery.merge( [], ret );
			for ( i = 0; i < templates.length; i++ ) {
				if ( templates[ i ].content ) {
					jQuery.merge( ret, getAll( templates[ i ].content, tag ) );
				}
			}
		}
	}

	if ( tag === undefined || tag && nodeName( context, tag ) ) {
		return jQuery.merge( [ context ], ret );
	}

	return ret;
}
