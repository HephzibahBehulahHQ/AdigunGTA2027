// Product-local build flag: no environment value can silently activate accounts.
export const productAccountsEnabled=false;
const wrapper=/<script type="module">import \{bootAccountGame\} from "\/src\/accounts\/bootstrap\.js";bootAccountGame\(\(\)=>import\("(\/src\/[^"\n]+\.js)"\)\);<\/script>/g;
export function transformAccountEntry(html,enabled=productAccountsEnabled){
 // Keep the original module graph/DOMContentLoaded contract while accounts are OFF.
 return enabled?html:html.replace(wrapper,'<script type="module" src="$1"></script>');
}
export function accountEntryPlugin(){return{name:'product-account-entry-contract',transformIndexHtml:{order:'pre',handler(html){return transformAccountEntry(html);}}};}
