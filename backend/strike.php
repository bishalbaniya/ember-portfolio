<?php
/**
 * Plugin Name: STRIKE Portfolio
 * Description: Portfolio editor and public read-only content for the STRIKE frontend.
 */
namespace Strike;
defined('ABSPATH') || exit;

const CHAPTERS = [
    'problem' => 'The problem', 'solution' => 'Proposed solution', 'role' => 'My role',
    'architecture' => 'Technical architecture', 'decisions' => 'Implementation decisions',
    'challenges' => 'Challenges', 'results' => 'Results', 'lessons' => 'Lessons learned',
];
const KINDS = ['Employment', 'Freelance', 'Education', 'Milestone'];
const PROFILE = [
    'name' => 'Name', 'role' => 'Profession', 'tagline' => 'Tagline',
    'introduction' => 'Introduction', 'background' => 'Background',
    'interests' => 'Development interests', 'philosophy' => 'Technical philosophy',
    'personal' => 'Outside of code', 'skills' => 'Skills (one per line)', 'portrait' => 'Portrait URL',
    'email' => 'Public email', 'github' => 'GitHub URL', 'linkedin' => 'LinkedIn URL',
    'socials' => 'Other profiles (one Label | URL per line)', 'resume' => 'Résumé URL',
    'availability' => 'Availability',
];
const PROJECT = [
    'category' => 'Category', 'description' => 'Description', 'stack' => 'Technologies (one per line)',
    'cover' => 'Cover image URL', 'live' => 'Live demo URL', 'github' => 'Repository URL',
] + CHAPTERS;
const EXPERIENCE = [
    'kind' => 'Kind', 'organization' => 'Organization', 'period' => 'Period',
    'responsibilities' => 'Responsibilities (one per line)', 'achievements' => 'Achievements (one per line)',
];
const SCHEMAS = ['strike_project' => PROJECT, 'strike_entry' => EXPERIENCE];
const URL_KEYS = ['cover', 'live', 'github', 'linkedin', 'portrait', 'resume'];
const DEFAULTS = ['name'=>'Bishal Baniya','role'=>'Software Developer','tagline'=>'One spark. A whole world.', 'github'=>'https://github.com/bishalbaniya'];

function lines($text) {
    return array_values(array_filter(array_map('trim', explode("\n", $text)), 'strlen'));
}
function clean($input, $schema) {
    $result = [];
    foreach ($schema as $key => $_) {
        $value = is_string($input[$key] ?? null) ? trim($input[$key]) : '';
        if (in_array($key, URL_KEYS, true)) {
            $value = esc_url_raw($value, ['https', 'http']);
        } elseif ($key === 'email') {
            $value = is_email($value) ? sanitize_email($value) : '';
        } elseif ($key === 'kind') {
            $value = in_array($value, KINDS, true) ? $value : KINDS[0];
        } else {
            $value = sanitize_textarea_field($value);
        }
        $result[$key] = $value;
    }
    return $result;
}
function fields($schema, $values) {
    echo '<p>For images and PDFs, upload a file under Media and paste its file URL here.</p><table class="form-table">';
    foreach ($schema as $key => $label) {
        $id = 'strike_' . $key;
        $name = 'strike_data[' . $key . ']';
        $value = $values[$key] ?? '';
        echo '<tr><th><label for="'.esc_attr($id).'">'.esc_html($label).'</label></th><td>';
        $attrs = 'id="'.esc_attr($id).'" name="'.esc_attr($name).'"';
        if ($key === 'kind') {
            echo "<select $attrs>";
            foreach (KINDS as $kind) {
                echo '<option '.selected($value, $kind, false).'>'.esc_html($kind).'</option>';
            }
            echo '</select>';
        } elseif (in_array($key, URL_KEYS, true) || in_array($key, ['email','name','role','tagline','category','period','organization','availability'], true) && $schema !== PROJECT) {
            $type = in_array($key, URL_KEYS, true) ? 'url' : ($key === 'email' ? 'email' : 'text');
            echo "<input $attrs class=\"large-text\" type=\"$type\" value=\"".esc_attr($value).'">';
        } else {
            echo "<textarea $attrs class=\"large-text\" rows=\"3\">".esc_textarea($value).'</textarea>';
        }
        echo '</td></tr>';
    }
    echo '</table>';
}

add_action('admin_menu', function () {
    add_menu_page('STRIKE portfolio','STRIKE','manage_options','strike',function () {
        if (!current_user_can('manage_options')) return;
        echo '<div class="wrap"><h1>STRIKE · Public profile</h1><p>These fields are public. Use Projects and Experience in the sidebar for individual entries.</p>';
        if (isset($_POST['strike_data'])) {
            check_admin_referer('strike_profile');
            $values = clean(wp_unslash($_POST['strike_data']), PROFILE);
            update_option('strike_profile', $values);
            echo '<div class="notice notice-success"><p>Profile saved.</p></div>';
        }
        echo '<form method="post">';
        wp_nonce_field('strike_profile');
        fields(PROFILE, get_option('strike_profile', DEFAULTS));
        submit_button();
        echo '</form></div>';
    }, 'dashicons-art', 3);
});
add_action('init', function () {
    foreach (['strike_project'=>['Projects','Project','portfolio'], 'strike_entry'=>['Experience','Experience entry','schedule']] as $type=>[$plural,$single,$icon]) {
        register_post_type($type, [
            'labels'=>['name'=>$plural,'singular_name'=>$single,'add_new_item'=>'Add '.$single,'edit_item'=>'Edit '.$single],
            'public'=>false,'show_ui'=>true,'show_in_menu'=>true,'menu_icon'=>'dashicons-'.$icon,
            'supports'=>['title','page-attributes'], 'rewrite'=>false, 'show_in_rest'=>false,
        ]);
    }
});
add_action('add_meta_boxes', function () {
    foreach (SCHEMAS as $type => $schema) {
        add_meta_box('strike_details','Portfolio details',function ($post) use ($schema) {
            wp_nonce_field('strike_entry_'.$post->ID,'strike_nonce');
            echo '<p>Use the title as the project name or role. Lower Order values appear first.</p>';
            fields($schema, get_post_meta($post->ID,'_strike',true));
        }, $type,'normal','high');
    }
});
add_action('save_post',function ($id, $post) {
    if (!isset(SCHEMAS[$post->post_type],$_POST['strike_nonce'],$_POST['strike_data'])
        || wp_is_post_autosave($id) || wp_is_post_revision($id)
        || !current_user_can('edit_post',$id)
        || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['strike_nonce'])), 'strike_entry_'.$id)) return;
    update_post_meta($id,'_strike',clean(wp_unslash($_POST['strike_data']), SCHEMAS[$post->post_type]));
},10,2);

function published($type) {
    $posts = get_posts(['post_type'=>$type,'post_status'=>'publish','has_password'=>false,
        'numberposts'=>-1, 'orderby'=>['menu_order'=>'ASC','date'=>'DESC','ID'=>'DESC']]);
    $rows = [];
    foreach ($posts as $post) {
        $item = clean(get_post_meta($post->ID, '_strike', true), SCHEMAS[$type]);
        $title = wp_strip_all_tags($post->post_title);
        if ($type === 'strike_project') {
            $item['name'] = $title;
            $item['stack'] = lines($item['stack']);
            foreach (CHAPTERS as $key => $label) {
                $item['study'][$label] = $item[$key];
                unset($item[$key]);
            }
        } else {
            $item['role'] = $title;
            foreach (['responsibilities','achievements'] as $key) $item[$key] = lines($item[$key]);
        }
        $rows[] = $item;
    }
    return $rows;
}
function payload() {
    $p = clean(get_option('strike_profile', DEFAULTS), PROFILE);
    $contact = array_intersect_key($p, array_flip(['email','github','linkedin','resume','availability']));
    $contact['socials'] = [];
    foreach (lines($p['socials']) as $line) {
        [$label,$url] = array_pad(array_map('trim',explode('|',$line,2)),2,'');
        $url = esc_url_raw($url,['http','https']);
        if ($label && $url) $contact['socials'][] = compact('label','url');
    }
    $about = array_intersect_key($p, array_flip(['introduction','background','interests','philosophy','personal','portrait']));
    $about['skills'] = lines($p['skills']);
    return [
        'name'=>$p['name'] ?: DEFAULTS['name'], 'role'=>$p['role'] ?: DEFAULTS['role'],
        'tagline'=>$p['tagline'] ?: DEFAULTS['tagline'], 'about'=>$about, 'contact'=>$contact,
        'projects'=>published('strike_project'), 'timeline'=>published('strike_entry'),
    ];
}
add_action('rest_api_init',function () {
    register_rest_route('strike/v1','/portfolio',[
        'methods'=>'GET','callback'=>__NAMESPACE__.'\\payload','permission_callback'=>'__return_true',
    ]);
});
