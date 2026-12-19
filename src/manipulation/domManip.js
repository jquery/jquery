import { jQuery } from "../core.js";
import { flat } from "../var/flat.js";
import { rscriptType } from "./var/rscriptType.js";
import { getAll } from "./getAll.js";
import { buildFragment } from "./buildFragment.js";
import { dataPriv } from "../data/var/dataPriv.js";
import { DOMEval } from "../core/DOMEval.js";
import { nodeName } from "../core/nodeName.js";
import { isArrayLike } from "../core/isArrayLike.js";

// Replace/restore the type attribute of script elements for safe DOM manipulation
function disableScript( elem ) {
	elem.type = ( elem.getAttribute( "type" ) !== null ) + "/" + elem.type;
	return elem;
}
function restoreScript( elem ) {
	if ( ( elem.type || "" ).slice( 0, 5 ) === "true/" ) {
		elem.type = elem.type.slice( 5 );
	} else {
		elem.removeAttribute( "type" );
	}

	return elem;
}

// A script element passed directly to a manipulation method, as opposed to
// one parsed from an HTML string or nested inside another element, can be
// left to the browser: inserting it runs the script, which also keeps it
// working under Trusted Types enforcement where the `src` was assigned a
// TrustedScriptURL. Reading the URL back and re-inserting it as a string,
// as the evaluation path below does, is blocked in that mode (gh-4963).
// Inline and `nomodule` scripts keep the existing behaviour.
function runsNatively( elem ) {
	return nodeName( elem, "script" ) &&
		!!elem.getAttribute( "src" ) &&
		rscriptType.test( ( elem.type || "" ).toLowerCase() ) &&
		!elem.noModule;
}

export function domManip( collection, args, callback, ignored ) {

	// Flatten any nested arrays
	args = flat( args );

	var fragment, first, scripts, hasScripts, node, doc, arg, j, nativeScripts,
		fragmentScripts, clonedScripts,
		i = 0,
		l = collection.length,
		iNoClone = l - 1,
		value = args[ 0 ],
		valueIsFunction = typeof value === "function";

	if ( valueIsFunction ) {
		return collection.each( function( index ) {
			var self = collection.eq( index );
			args[ 0 ] = value.call( this, index, self.html() );
			domManip( self, args, callback, ignored );
		} );
	}

	if ( l ) {

		// Collect top-level script elements that the browser will run on
		// insertion, so they are neither disabled nor evaluated manually.
		nativeScripts = [];
		for ( i = 0; i < args.length; i++ ) {
			arg = args[ i ];
			if ( arg && arg.nodeType === 1 ) {
				if ( runsNatively( arg ) ) {
					nativeScripts.push( arg );
				}
			} else if ( arg && typeof arg !== "string" && isArrayLike( arg ) ) {
				for ( j = 0; j < arg.length; j++ ) {
					if ( arg[ j ] && arg[ j ].nodeType === 1 && runsNatively( arg[ j ] ) ) {
						nativeScripts.push( arg[ j ] );
					}
				}
			}
		}
		i = 0;

		// Dynamically inserted scripts run asynchronously by default;
		// keep top-level scripts executing in insertion order, as they
		// did when they were evaluated synchronously, unless the caller
		// explicitly opted into async execution.
		for ( j = 0; j < nativeScripts.length; j++ ) {
			if ( !nativeScripts[ j ].hasAttribute( "async" ) &&
				( nativeScripts[ j ].type || "" ).toLowerCase() !== "module" ) {
				nativeScripts[ j ].async = false;
			}
		}

		fragment = buildFragment( args, collection[ 0 ].ownerDocument, false, collection, ignored );
		first = fragment.firstChild;

		if ( fragment.childNodes.length === 1 ) {
			fragment = first;
		}

		// Require either new content or an interest in ignored elements to invoke the callback
		if ( first || ignored ) {
			fragmentScripts = getAll( fragment, "script" );
			scripts = jQuery.map( fragmentScripts, function( elem ) {
				return nativeScripts.indexOf( elem ) > -1 ? null : disableScript( elem );
			} );
			hasScripts = scripts.length;

			// Use the original fragment for the last item
			// instead of the first because it can end up
			// being emptied incorrectly in certain situations (trac-8070).
			for ( ; i < l; i++ ) {
				node = fragment;

				if ( i !== iNoClone ) {
					node = jQuery.clone( node, true, true );

					// Keep references to cloned scripts for later restoration,
					// skipping clones of scripts that run natively; cloned
					// scripts line up positionally with the fragment's.
					if ( hasScripts ) {
						clonedScripts = getAll( node, "script" );
						for ( j = 0; j < clonedScripts.length; j++ ) {
							if ( nativeScripts.indexOf( fragmentScripts[ j ] ) < 0 ) {
								scripts.push( clonedScripts[ j ] );
							}
						}
					}
				}

				callback.call( collection[ i ], node, i );
			}

			if ( hasScripts ) {
				doc = scripts[ scripts.length - 1 ].ownerDocument;

				// Re-enable scripts
				jQuery.map( scripts, restoreScript );

				// Evaluate executable scripts on first document insertion
				for ( i = 0; i < hasScripts; i++ ) {
					node = scripts[ i ];
					if ( rscriptType.test( node.type || "" ) &&
						!dataPriv.get( node, "globalEval" ) &&
						jQuery.contains( doc, node ) ) {

						if ( node.src && ( node.type || "" ).toLowerCase()  !== "module" ) {

							// Optional AJAX dependency, but won't run scripts if not present
							if ( jQuery._evalUrl && !node.noModule ) {
								jQuery._evalUrl( node.src, {
									nonce: node.nonce,
									crossOrigin: node.crossOrigin
								}, doc );
							}
						} else {
							DOMEval( node.textContent, node, doc );
						}
					}
				}
			}
		}
	}

	return collection;
}
