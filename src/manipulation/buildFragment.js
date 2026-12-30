import { jQuery } from "../core.js";
import { toType } from "../core/toType.js";
import { isAttached } from "../core/isAttached.js";
import { arr } from "../var/arr.js";
import { rtagName } from "./var/rtagName.js";
import { rscriptType } from "./var/rscriptType.js";
import { wrapMap } from "./wrapMap.js";
import { getAll } from "./getAll.js";
import { setGlobalEval } from "./setGlobalEval.js";
import { isArrayLike } from "../core/isArrayLike.js";

var rhtml = /<|&#?\w+;/;

// `getAll` relies on `querySelectorAll`, which doesn't reach into template
// contents as they're held in a separate document fragment. Collect the
// scripts hidden there, at any depth and through nested templates, so that
// callers asking for executables see them as well.
function getTemplateScripts( node ) {
	var content, i,
		templates = jQuery.merge( [], getAll( node, "template" ) ),
		scripts = [];

	for ( i = 0; i < templates.length; i++ ) {

		// Support: IE <=11+
		// IE has no template element; children of such an unknown element are
		// regular descendants that `getAll` already covers.
		content = templates[ i ].content;

		if ( content ) {
			jQuery.merge( templates, getAll( content, "template" ) );
			jQuery.merge( scripts, getAll( content, "script" ) );
		}
	}

	return scripts;
}

export function buildFragment( elems, context, scripts, selection, ignored ) {
	var elem, tmp, tag, wrap, attached, i, j,
		fragment = context.createDocumentFragment(),
		nodes = [],
		l = elems.length;

	for ( i = 0; i < l; i++ ) {
		elem = elems[ i ];

		if ( elem || elem === 0 ) {

			// Add nodes directly
			if ( toType( elem ) === "object" && ( elem.nodeType || isArrayLike( elem ) ) ) {
				jQuery.merge( nodes, elem.nodeType ? [ elem ] : elem );

			// Convert non-html into a text node
			} else if ( !rhtml.test( elem ) ) {
				nodes.push( context.createTextNode( elem ) );

			// Convert html into DOM nodes
			} else {
				tmp = tmp || fragment.appendChild( context.createElement( "div" ) );

				// Deserialize a standard representation
				tag = ( rtagName.exec( elem ) || [ "", "" ] )[ 1 ].toLowerCase();
				wrap = wrapMap[ tag ] || arr;

				// Create wrappers & descend into them.
				j = wrap.length;
				while ( --j > -1 ) {
					tmp = tmp.appendChild( context.createElement( wrap[ j ] ) );
				}

				tmp.innerHTML = jQuery.htmlPrefilter( elem );

				jQuery.merge( nodes, tmp.childNodes );

				// Remember the top-level container
				tmp = fragment.firstChild;

				// Ensure the created nodes are orphaned (trac-12392)
				tmp.textContent = "";
			}
		}
	}

	// Remove wrapper from fragment
	fragment.textContent = "";

	for ( i = 0; i < nodes.length; i++ ) {
		elem = nodes[ i ];

		// Skip elements already in the context collection (trac-4087)
		if ( selection && jQuery.inArray( elem, selection ) > -1 ) {
			if ( ignored ) {
				ignored.push( elem );
			}
			continue;
		}

		attached = isAttached( elem );

		// Append to fragment
		tmp = getAll( fragment.appendChild( elem ), "script" );

		// Preserve script evaluation history
		if ( attached ) {
			setGlobalEval( tmp );
		}

		// Capture executables
		if ( scripts ) {

			// Scripts nested in template contents are invisible to `getAll`,
			// so add them before filtering for executables.
			tmp = jQuery.merge( jQuery.merge( [], tmp ), getTemplateScripts( elem ) );

			for ( j = 0; j < tmp.length; j++ ) {
				elem = tmp[ j ];
				if ( rscriptType.test( elem.type || "" ) ) {
					scripts.push( elem );
				}
			}
		}
	}

	return fragment;
}
